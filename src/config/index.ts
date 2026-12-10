import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT || 5000,
  // database_url: process.env.DATABASE_URL, // পরে ডাটাবেজ কানেক্ট করলে এখানে যোগ করবে
};

export default config;
