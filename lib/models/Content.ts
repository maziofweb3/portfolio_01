import mongoose from "mongoose";

const MediaSchema = new mongoose.Schema({
  url: { type: String, required: true },
  alt: { type: String, default: "" },
  type: { type: String, enum: ["image", "video", "document"], required: true },
  filename: { type: String, required: true },
});

const HeroContentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    profileImage: MediaSchema,
    ctaText: { type: String, required: true },
    ctaLink: { type: String, required: true },
    typeAnimationSequence: [{ type: String }],
  },
  { timestamps: true }
);

const AboutContentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    bio: { type: String, required: true },
    profileImage: MediaSchema,
    skills: [{ type: String }],
    experience: [
      {
        title: String,
        company: String,
        duration: String,
        description: String,
      },
    ],
    education: [
      {
        degree: String,
        institution: String,
        year: String,
        description: String,
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
        credentialUrl: String,
      },
    ],
  },
  { timestamps: true }
);

const ContactContentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    location: { type: String },
    socialLinks: [
      {
        platform: String,
        url: String,
        icon: String,
      },
    ],
  },
  { timestamps: true }
);

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: MediaSchema,
    tags: [{ type: String }],
    githubUrl: { type: String },
    liveUrl: { type: String },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ProjectsContentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    projects: [ProjectSchema],
  },
  { timestamps: true }
);

// Export models
export const HeroContent =
  mongoose.models.HeroContent ||
  mongoose.model("HeroContent", HeroContentSchema);
export const AboutContent =
  mongoose.models.AboutContent ||
  mongoose.model("AboutContent", AboutContentSchema);
export const ContactContent =
  mongoose.models.ContactContent ||
  mongoose.model("ContactContent", ContactContentSchema);
export const ProjectsContent =
  mongoose.models.ProjectsContent ||
  mongoose.model("ProjectsContent", ProjectsContentSchema);
