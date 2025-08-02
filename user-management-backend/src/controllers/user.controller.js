const User = require('../models/User');
const fs = require('fs');
const path = require('path');
const redisClient = require('../config/redisClient');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { fullName } = req.body;

    if (fullName) user.fullName = fullName;

    // Handle profile image upload
    if (req.file) {
      // Delete old image if exists
      if (user.profileImage) {
        const oldImagePath = path.join(__dirname, '../../uploads', user.profileImage);
        if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
      }
      user.profileImage = req.file.filename;
    }

    await user.save();

    res.json({ message: 'Profile updated successfully', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const cacheKey = 'users:all';

    const cached = await redisClient.get(cacheKey);
    if (cached) {
      console.log('📦 Serving from Redis cache');
      return res.json(JSON.parse(cached));
    }

    let { page = 1, limit = 10, search = '' } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const offset = (page - 1) * limit;

    const whereCondition = search
      ? {
          [Op.or]: [
            { email: { [Op.like]: `%${search}%` } },
            { name: { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { rows: users, count } = await User.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      attributes: ['id', 'name', 'email', 'role'], // Only select these fields
      order: [['createdAt', 'DESC']],
    });
    
    await redisClient.setEx(cacheKey, 120, JSON.stringify(users));

    res.json({
      users,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
