require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const PORT = process.env.PORT || 5000;

const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/posts?directConnection=true';

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Post = mongoose.model('Post', postSchema);

const app = express();

app.use(cors());

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    mongo: mongoose.connection.readyState === 1,
  });
});

app.get('/posts', async (_req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

app.get('/posts/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
      });
    }

    res.json(post);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

app.post('/posts', async (req, res) => {
  try {
    const post = await Post.create(req.body);

    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({
      error: err.message,
    });
  }
});

app.put('/posts/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
      });
    }

    res.json(post);
  } catch (err) {
    res.status(400).json({
      error: err.message,
    });
  }
});

app.delete('/posts/:id', async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);

    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
      });
    }

    res.json({
      message: 'Post deleted',
      post,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

async function connectWithRetry(retries = 30, delayMs = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(MONGO_URI);

      console.log('Connected to MongoDB');

      return;
    } catch (err) {
      console.log(
        `MongoDB connect attempt ${i + 1}/${retries}: ${err.message}`
      );

      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  throw new Error('Could not connect to MongoDB');
}

connectWithRetry()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error(err);

    process.exit(1);
  });