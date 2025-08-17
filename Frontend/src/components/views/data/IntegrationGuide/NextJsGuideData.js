export const NextJsguideData = [
  {
    title: 'Integration Overview',
    content: `This guide helps you integrate the Fritado Webhook API into your Next.js website, enabling automatic blog posting. 
      The webhook will receive blog data, store it in your database, and save images locally.`,
    code: `https://yourdomainname.com/fritado/api/webhook`,
  },
  {
    title: 'Create Webhook API Route',
    content: `Create a new API route in your Next.js project at /app/api/fritado/webhook/route.js and paste the following code:`,
    code: `import { NextResponse } from "next/server";
  import dbConnect from "../../../../src/lib/database"; // Modify based on your database setup
  import Blog from "../../../../src/Models/Blog/BlogModal"; // Modify according to your blog schema
  import fs from "fs";
  import path from "path";
  import https from "https";
  import http from "http";
  
  async function downloadImage(imageUrl, savePath) {
    return new Promise((resolve, reject) => {
      const client = imageUrl.startsWith("https") ? https : http;
      client.get(imageUrl, (response) => {
        if (response.statusCode !== 200) {
          return reject(new Error(\`Failed to download image: \${response.statusCode}\`));
        }
  
        const fileStream = fs.createWriteStream(savePath);
        response.pipe(fileStream);
  
        fileStream.on("finish", () => {
          fileStream.close(() => resolve(savePath));
        });
  
        fileStream.on("error", (err) => {
          fs.unlink(savePath, () => reject(err));
        });
      }).on("error", reject);
    });
  }
  
  export async function POST(req) {
    try {
      const textBody = await req.text();
      let jsonBody;
      try {
        jsonBody = JSON.parse(textBody);
      } catch (parseError) {
        return NextResponse.json({ success: false, message: "Invalid JSON format" }, { status: 400 });
      }
  
      const { blogTopic, blogDescription, image } = jsonBody;
  
      if (!blogTopic || !blogDescription) {
        return NextResponse.json({ success: false, message: "Blog topic and content are required." }, { status: 400 });
      }
  
      let localImagePath = "";
  
      if (image) {
        const uploadsDir = path.join(process.cwd(), "public/uploads");
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }
  
        const imageName = \`\${Date.now()}-\${path.basename(image)}\`;
        const imagePath = path.join(uploadsDir, imageName);
  
        try {
          await downloadImage(image, imagePath);
          localImagePath = \`/uploads/\${imageName}\`;
        } catch (error) {
          console.error("❌ Image download failed:", error.message);
        }
      }
  
      const newBlog = new Blog({
        blogTopic,
        blogDescription: blogDescription,
        uploadImage: localImagePath,
      });
  
      await newBlog.save();
  
      return NextResponse.json({ success: true, message: "Blog received successfully!" });
    } catch (error) {
      return NextResponse.json({ success: false, message: \`Error receiving blog: \${error.message}\` }, { status: 500 });
    }
  }`,
  },
  {
    title: 'Connect to Your MongoDB Database',
    content: `Ensure your database connection is properly set up in src/lib/database.js. If you don't have this file, create it and use the following code.`,
    code: `import mongoose from "mongoose";
  
  const MONGODB_URI = process.env.MONGODB_URI;
  
  let cached = global.mongoose || { conn: null, promise: null };
  
  async function dbConnect() {
    if (cached.conn) {
      return cached.conn;
    }
  
    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }
  
    cached.conn = await cached.promise;
    return cached.conn;
  }
  
  export default dbConnect;`,
  },
  {
    title: 'Set Up Blog Schema',
    content: `Modify or create your blog schema in src/Models/Blog/BlogModal.js according to your database structure.`,
    code: `import mongoose from "mongoose";
  
  const BlogSchema = new mongoose.Schema({
    blogTopic: { type: String, required: true },
    blogDescription: { type: String, required: true },
    uploadImage: { type: String }, // Stores the local path of the image
  }, { timestamps: true });
  
  export default mongoose.models.Blog || mongoose.model("Blog", BlogSchema);`,
  },
  {
    title: 'Set Up .env Variables',
    content: `Ensure you have your MongoDB connection string defined in your .env.local file.`,
    code: `MONGODB_URI=your-mongodb-connection-string`,
  },
  {
    title: 'Test Webhook Using Postman',
    content: `Once your webhook is set up, test it using Postman with a POST request to your webhook URL.`,
    code: `{
    "blogTopic": "Next.js Webhooks",
    "blogDescription": "This is a test blog post received via webhook.",
    "image": "https://example.com/sample-image.jpg"
  }`,
  },
  {
    title: 'Deploy Your Webhook',
    content: `Once your webhook is working correctly, deploy your Next.js project to a hosting service like Vercel, AWS, DigitalOcean, or your own server.`,
    code: '',
  },
]
