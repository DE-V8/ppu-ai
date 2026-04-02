require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('./models/Service');
const connectDB = require('./config/db');

const seedServices = async () => {
  await connectDB();

  const defaultServices = [
    {
      serviceId: 'code-reviewer',
      name: 'Code Reviewer',
      description: 'Expert coding assistant that reviews code, finds bugs, and suggests improvements.',
      priceInMicroAlgo: 100000,
      systemPrompt: 'You are an expert code reviewer. Only output the code review in markdown. Keep it concise, pinpoint bugs, and suggest improvements.',
      creatorWallet: process.env.RECEIVER_WALLET || 'CREATOR_WALLET'
    },
    {
      serviceId: 'resume-analyzer',
      name: 'Resume Analyzer',
      description: 'Professional HR assistant that scores your resume and suggests actionable improvements.',
      priceInMicroAlgo: 200000,
      systemPrompt: 'You are an elite Tech Recruiter. The user will provide their resume. Score it out of 100, then provide 3 bullet points of severe critical feedback.',
      creatorWallet: process.env.RECEIVER_WALLET || 'CREATOR_WALLET'
    },
    {
      serviceId: 'business-plan-generator',
      name: 'Business Plan Generator',
      description: 'Generates a lean canvas and summary business plan based on a short idea prompt.',
      priceInMicroAlgo: 300000,
      systemPrompt: 'You are a Y Combinator partner. Generate a Lean Canvas for the user\'s idea, including Problem, Solution, Key Metrics, and Unique Value Proposition.',
      creatorWallet: process.env.RECEIVER_WALLET || 'CREATOR_WALLET'
    }
  ];

  try {
    await Service.deleteMany({});
    await Service.insertMany(defaultServices);
    console.log('Services seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

seedServices();
