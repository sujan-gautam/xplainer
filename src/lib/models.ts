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
    id: { type: Number, required: true },
    caption: { type: String, required: true },
    narration: { type: String, required: true },
    takeaway: { type: String, required: true },
    sceneType: { type: String, default: "default-flow" },
    objects: [
      {
        id: String,
        type: String,
        description: String,
        position: String,
      },
    ],
    actions: [
      {
        subject: String,
        action: String,
        target: String,
        description: String,
      },
    ],
    transitionFromPrevious: String,
    keyTerms: [String],
  },
  { _id: false }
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
  { timestamps: true }
);

// Compound index for efficient user project queries
ProjectSchema.index({ userId: 1, updatedAt: -1 });

export const Project: Model<IProject> =
  (mongoose.models.Project as Model<IProject>) || mongoose.model<IProject>("Project", ProjectSchema);
