const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "db.json");

const INITIAL_VIDEOS = [
  {
    id: "video-1",
    title:
      "Ultimate AI Masterclass For Beginners [Free Course] - Learn ChatGPT, Prompt Engineering, AI Tools",
    description:
      "Learn the fundamentals of Artificial Intelligence and discover how AI tools are transforming the way we work and create. This beginner-friendly masterclass covers AI concepts, ChatGPT, prompt engineering, popular AI tools, AI-powered content creation, app development, and ways to monetize AI skills. Perfect for students, developers, freelancers, and business owners looking to leverage AI in their careers.",
    url: "https://www.youtube.com/watch?v=CT_WEGUKejQ",
    thumbnail: "https://img.youtube.com/vi/CT_WEGUKejQ/maxresdefault.jpg",
  },
  {
    id: "video-2",
    title: "Learn All the JavaScript Basics in 20 Minutes",
    description:
      "Master the fundamentals of JavaScript in just 20 minutes. This beginner-friendly tutorial covers variables, data types, operators, conditions, loops, functions, arrays, objects, and essential JavaScript concepts that form the foundation of modern web development. Perfect for beginners starting their journey in frontend or full-stack development.",
    url: "https://www.youtube.com/watch?v=xKOyDDuQSVY",
    thumbnail: "https://img.youtube.com/vi/xKOyDDuQSVY/maxresdefault.jpg",
  },
  {
    id: "video-3",
    title: "React Tutorial for Beginners",
    description:
      "Get started with React and learn how to build modern, interactive user interfaces. This tutorial introduces core React concepts including components, JSX, props, state, event handling, and hooks, helping you understand how React applications are structured and why React has become one of the most popular frontend libraries in the world.",
    url: "https://www.youtube.com/watch?v=SqcY0GlETPk",
    thumbnail: "https://img.youtube.com/vi/SqcY0GlETPk/maxresdefault.jpg",
  },
  {
    id: "video-4",
    title: "JavaScript Backend Course - Express.js & Node.js 24 Minutes",
    description:
      "Learn how to create robust RESTful APIs using Node.js and Express.js. This tutorial covers routing, middleware, handling requests and responses, working with JSON data, and structuring backend applications effectively. A great starting point for developers looking to build backend services or MERN stack applications.",
    url: "https://www.youtube.com/watch?v=ha_leEpnT30",
    thumbnail: "https://img.youtube.com/vi/ha_leEpnT30/maxresdefault.jpg",
  },
  {
    id: "video-5",
    title: "AI Agents, Clearly Explained",
    description:
      "Discover what AI agents are and how they differ from traditional AI applications. This video explains autonomous agents, decision-making systems, memory, planning, and tool usage in simple terms, helping you understand the technology behind modern AI assistants and agentic workflows that are shaping the future of software development and automation.",
    url: "https://www.youtube.com/watch?v=FwOTs4UxQS4",
    thumbnail: "https://img.youtube.com/vi/FwOTs4UxQS4/maxresdefault.jpg",
  },
];

function initDb() {
  if (!fs.existsSync(DB_PATH)) {
    const defaultDb = {
      users: [],
      bookmarks: [],
      watch_progress: [],
      videos: INITIAL_VIDEOS,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2), "utf-8");
  } else {
    // Ensure videos are present
    const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    if (!data.videos || data.videos.length === 0) {
      data.videos = INITIAL_VIDEOS;
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
    }
  }
}

function readDb() {
  initDb();
  try {
    const content = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading database file", error);
    return {
      users: [],
      bookmarks: [],
      watch_progress: [],
      videos: INITIAL_VIDEOS,
    };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error writing database file", error);
    return false;
  }
}

module.exports = {
  readDb,
  writeDb,
  INITIAL_VIDEOS,
};
