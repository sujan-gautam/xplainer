import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    image: { type: String },
  },
  { timestamps: true }
);

// Prevent model re-compilation in dev
export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>("User", UserSchema);

export interface IScene {
  id: number;
  caption: string;
  narration: string;
  takeaway: string;
  sceneType: string;
  objects: Array<{
    id: string;
    type: string;
    description: string;
    position: string;
  }>;
  actions: Array<{
    subject: string;
    action: string;
    target?: string;
    description: string;
  }>;
  transitionFromPrevious?: string;
  keyTerms?: string[];
}

export interface IProject extends Document {
  userId: string;
  userEmail: string;
  title: string;
  summary: string;
  topic: string;
  readingLevel: string;
  scenes: IScene[];
  thumbnailUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SceneSchema = new Schema<IScene>(
  {
    id: { type: Number },
    caption: { type: String, default: "" },
    narration: { type: String, default: "" },
    takeaway: { type: String, default: "" },
    sceneType: { type: String, default: "default-flow" },
    objects: { type: [Schema.Types.Mixed], default: [] },
    actions: { type: [Schema.Types.Mixed], default: [] },
    transitionFromPrevious: { type: String, default: "" },
    keyTerms: { type: [String], default: [] },
  },
  { _id: false, strict: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, default: "" },
    topic: { type: String, required: true },
    readingLevel: { type: String, default: "standard" },
    scenes: [SceneSchema],
    thumbnailUrl: { type: String },
  },
  { timestamps: true, strict: false }
);

// Compound index for efficient user project queries
ProjectSchema.index({ userId: 1, updatedAt: -1 });

// Delete cached model so schema changes apply on hot reload in dev
if (mongoose.models.Project) delete mongoose.models.Project;

export const Project: Model<IProject> =
  mongoose.model<IProject>("Project", ProjectSchema);
