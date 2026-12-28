
import express from 'express';
import {
  createMigration,
  getMigrationById,
  getMigrationHistory,
} from '../controllers/migrationController.js';

const router = express.Router();

console.log('MIGRATION ROUTES LOADED');

router.get('/test', (req, res) => {
  res.json({
    message: 'Migration routes are working!'
  });
});


router.get('/', getMigrationHistory);
router.get('/:id', getMigrationById);
router.post('/', createMigration);

export default router;
