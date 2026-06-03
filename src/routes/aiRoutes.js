const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middlewares/auth');

/**
 * @route   GET /api/ai/free-model
 * @desc    Accessible by all logged-in users 
 * @access  Private
 */
router.get('/free-model', protect, (req, res) => {
  res.status(200).json({
    success: true,
    model: 'AI-Genius Text-Lite (Free Model)',
    message: 'Access granted to Free Model endpoint.',
    user: {
      email: req.user.email,
      role: req.user.role
    },
    data: {
      generatedText: 'Hello! I am the Free AI Model. Your text generation request was processed successfully.'
    }
  });
});

/**
 * @route   POST /api/ai/premium-model
 * @desc    Accessible only by Premium_User and Admin
 * @access  Private (Premium_User, Admin)
 */
router.post('/premium-model', protect, restrictTo('Premium_User', 'Admin'), (req, res) => {
  const { prompt } = req.body;

  res.status(200).json({
    success: true,
    model: 'AI-Genius Ultra-Heavy & Image-Gen (Premium Model)',
    message: 'Access granted to Premium Model endpoint.',
    user: {
      email: req.user.email,
      role: req.user.role
    },
    data: {
      promptReceived: prompt || 'Generate a breathtaking landscape at sunset',
      generatedImage: 'https://cdn.ai-genius.com/renders/sunset_landscape_mock.png',
      generatedText: 'Premium inference completed. High-fidelity prompt output generated successfully.'
    }
  });
});

/**
 * @route   DELETE /api/ai/purge-cache
 * @desc    Purge system Cache. Accessible only by Admin
 * @access  Private (Admin)
 */

router.delete('/purge-cache', protect, restrictTo('Admin'), (req, res) => {
  res.status(200).json({
    success: true,
    model: 'System Management Operations',
    message: 'Access granted to Purge Cache endpoint. Cache purged successfully.',
    user: {
      email: req.user.email,
      role: req.user.role
    },
    systemMetrics: {
      cacheFreedMB: 4892.4,
      affectedNodes: ['ai-node-01', 'ai-node-02', 'inference-gpu-cluster-us-east']
    }
  });
});

module.exports = router;
