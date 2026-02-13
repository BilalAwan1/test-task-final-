import express from 'express';
const router = express.Router();
import {
  createLead,
  getLeads,
  updateLead,
  deleteLead,
  getLeadStats,
} from '../controllers/leadController.js';

router.route('/').post(createLead).get(getLeads);
router.route('/stats').get(getLeadStats);
router.route('/:id').put(updateLead).delete(deleteLead);

export default router;
