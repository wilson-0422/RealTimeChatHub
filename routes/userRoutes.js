const { Router } = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

const router = Router();

router.get('/', authenticate, userController.list);
router.get('/search', authenticate, userController.search);
router.get('/:id', authenticate, userController.getById);
router.put('/profile', authenticate, userController.updateProfile);

module.exports = router;