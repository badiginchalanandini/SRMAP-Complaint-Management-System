import { Router } from "express";
import multer from "multer";
import path from "path";
import { db } from "../db";
import { complaints, users, feedbacks, facultyFeedbacks } from "../db/schema";
import { eq, desc, and } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { authenticateToken } from "./auth";
import { GoogleGenAI, Type } from "@google/genai";

export const apiRouter = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Smart Routing Logic
function determineDepartment(category: string): string {
  switch (category) {
    case "Equipment": return "IKTM";
    case "Security": return "CSO";
    case "Discipline": return "DSA";
    case "Faculty": return "Admin";
    case "General": return "Student Affairs";
    default: return "Student Affairs";
  }
}

// Generate Complaint ID
async function generateComplaintId(): Promise<string> {
  const year = new Date().getFullYear();
  const latestComplaint = await db.select().from(complaints).orderBy(desc(complaints.id)).limit(1).get();
  
  let seq = 1;
  if (latestComplaint && latestComplaint.complaintId.startsWith(`SRMAP-${year}-`)) {
    const parts = latestComplaint.complaintId.split("-");
    seq = parseInt(parts[2], 10) + 1;
  }
  
  return `SRMAP-${year}-${seq.toString().padStart(4, "0")}`;
}

// Rewrite Complaint Description with AI
apiRouter.post("/rewrite-complaint", authenticateToken, async (req: any, res) => {
  try {
    const { description } = req.body;
    if (!description) {
      return res.status(400).json({ error: "Description is required" });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Rewrite the following complaint in a formal and polite tone without harsh language: ${description}`
    });

    const resultText = response.text?.trim();
    if (!resultText) {
      return res.status(500).json({ error: "Failed to rewrite description" });
    }

    res.json({ suggestion: resultText });
  } catch (error) {
    console.error("AI Rewrite error:", error);
    res.status(500).json({ error: "Failed to rewrite description" });
  }
});

// Create Complaint
apiRouter.post("/complaints", authenticateToken, upload.single("media"), async (req: any, res) => {
  try {
    const data = req.body;
    const complaintId = await generateComplaintId();
    const assignedDepartment = determineDepartment(data.category);
    
    const mediaUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db.insert(complaints).values({
      complaintId,
      userId: req.user.id,
      school: data.school,
      program: data.program,
      department: data.specialization || data.department, // Fallback for old data or if schema not updated
      section: data.section,
      registrationNumber: data.registrationNumber,
      block: data.block,
      floor: data.floor,
      roomNumber: data.roomNumber,
      category: data.category,
      description: data.description,
      priority: data.priority,
      mediaUrl,
      isAnonymous: data.isAnonymous === "true",
      assignedDepartment,
      status: "Pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    res.json(result[0]);
  } catch (error) {
    console.error("Create complaint error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get Complaints
apiRouter.get("/complaints", authenticateToken, async (req: any, res) => {
  try {
    let query;
    const complainant = alias(users, "complainant");
    const technician = alias(users, "technician");
    
    if (req.user.role === "student" || req.user.role === "faculty" || req.user.role === "hod") {
      query = db.select({
        complaint: complaints,
        technician: {
          name: users.name,
          mobileNumber: users.mobileNumber
        }
      })
      .from(complaints)
      .leftJoin(users, eq(complaints.technicianId, users.id))
      .where(eq(complaints.userId, req.user.id))
      .orderBy(desc(complaints.createdAt));
    } else if (req.user.role === "technician") {
      query = db.select({
        complaint: complaints,
        user: {
          name: users.name,
          email: users.email
        }
      })
      .from(complaints)
      .leftJoin(users, eq(complaints.userId, users.id))
      .where(eq(complaints.technicianId, req.user.id))
      .orderBy(desc(complaints.createdAt));
    } else {
      // Admin
      query = db.select({
        complaint: complaints,
        user: {
          name: complainant.name,
          email: complainant.email
        },
        technician: {
          name: technician.name,
          mobileNumber: technician.mobileNumber
        }
      })
      .from(complaints)
      .leftJoin(complainant, eq(complaints.userId, complainant.id))
      .leftJoin(technician, eq(complaints.technicianId, technician.id))
      .orderBy(desc(complaints.createdAt));
    }

    const results = await query.all();
    
    // Format results to hide user info if anonymous (for non-admins/non-HODs)
    const formattedResults = results.map((r: any) => {
      if (r.complaint.isAnonymous && req.user.role !== "admin" && req.user.role !== "hod" && r.user) {
        r.user = { name: "Anonymous", email: "Hidden" };
      }
      // For HOD, faculty complaints should also be anonymous if requested
      if (r.complaint.isAnonymous && req.user.role === "hod" && r.user) {
        r.user = { name: "Anonymous Staff/Student", email: "Hidden" };
      }
      return r;
    });

    res.json(formattedResults);
  } catch (error) {
    console.error("Get complaints error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update Complaint Status/Assignment
apiRouter.patch("/complaints/:id", authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;
    const { status, technicianId } = req.body;
    
    const complaint = await db.select().from(complaints).where(eq(complaints.id, parseInt(id))).get();
    
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }

    // Access control
    if (req.user.role === "student" || req.user.role === "faculty") {
      // Students/Faculty can only edit if status is Pending
      if (complaint.status !== "Pending") {
        return res.status(403).json({ error: "Cannot edit complaint once in progress" });
      }
    } else if (req.user.role === "technician") {
      if (complaint.technicianId !== req.user.id) {
        return res.status(403).json({ error: "Not assigned to this complaint" });
      }
    } else if (req.user.role === "hod") {
      const hodUser = await db.select().from(users).where(eq(users.id, req.user.id)).get();
      if (complaint.department !== hodUser?.department) {
        return res.status(403).json({ error: "Not in your department" });
      }
    }

    const updateData: any = { updatedAt: new Date() };
    if (status) updateData.status = status;
    if (technicianId && (req.user.role === "admin" || req.user.role === "hod")) updateData.technicianId = technicianId;

    const result = await db.update(complaints)
      .set(updateData)
      .where(eq(complaints.id, parseInt(id)))
      .returning();

    res.json(result[0]);
  } catch (error) {
    console.error("Update complaint error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get Technicians
apiRouter.get("/technicians", authenticateToken, async (req: any, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }
    
    const techs = await db.select({
      id: users.id,
      name: users.name,
      department: users.department,
      mobileNumber: users.mobileNumber
    }).from(users).where(eq(users.role, "technician")).all();
    
    res.json(techs);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Submit Feedback
apiRouter.post("/feedbacks", authenticateToken, async (req: any, res) => {
  try {
    const { complaintId, rating, comments } = req.body;
    
    const result = await db.insert(feedbacks).values({
      complaintId,
      userId: req.user.id,
      rating,
      comments,
      createdAt: new Date()
    }).returning();
    
    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Submit Faculty Feedback
apiRouter.post("/faculty-feedbacks", authenticateToken, async (req: any, res) => {
  try {
    const { isAnonymous, facultyName, department, subject, rating, comments } = req.body;
    
    const result = await db.insert(facultyFeedbacks).values({
      userId: isAnonymous ? null : req.user.id,
      isAnonymous,
      facultyName,
      department,
      subject,
      rating,
      comments,
      createdAt: new Date()
    }).returning();
    
    res.json(result[0]);
  } catch (error) {
    console.error("Submit faculty feedback error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get Faculty Feedbacks (HOD)
apiRouter.get("/hod/feedbacks", authenticateToken, async (req: any, res) => {
  try {
    if (req.user.role !== "hod") {
      return res.status(403).json({ error: "Access denied" });
    }
    
    const hodUser = await db.select().from(users).where(eq(users.id, req.user.id)).get();
    if (!hodUser) return res.status(404).json({ error: "HOD not found" });

    const feedbacks = await db.select({
      feedback: facultyFeedbacks,
      user: {
        name: users.name
      }
    })
    .from(facultyFeedbacks)
    .leftJoin(users, eq(facultyFeedbacks.userId, users.id))
    .where(eq(facultyFeedbacks.department, hodUser.department || ""))
    .orderBy(desc(facultyFeedbacks.createdAt))
    .all();

    // Anonymize
    const formatted = feedbacks.map((f: any) => {
      if (f.feedback.isAnonymous) {
        f.user = { name: "Anonymous Student" };
      }
      return f;
    });

    res.json(formatted);
  } catch (error) {
    console.error("Get HOD feedbacks error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Analytics (Admin)
apiRouter.get("/analytics", authenticateToken, async (req: any, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }
    
    const allComplaints = await db.select().from(complaints).all();
    
    const analytics = {
      total: allComplaints.length,
      pending: allComplaints.filter(c => c.status === "Pending").length,
      inProgress: allComplaints.filter(c => c.status === "In Progress").length,
      resolved: allComplaints.filter(c => c.status === "Resolved").length,
      byCategory: allComplaints.reduce((acc: any, c) => {
        acc[c.category] = (acc[c.category] || 0) + 1;
        return acc;
      }, {}),
      byDepartment: allComplaints.reduce((acc: any, c) => {
        if (c.assignedDepartment) {
          acc[c.assignedDepartment] = (acc[c.assignedDepartment] || 0) + 1;
        }
        return acc;
      }, {})
    };
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});
