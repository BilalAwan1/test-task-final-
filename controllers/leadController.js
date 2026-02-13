import mongoose from 'mongoose';
import Lead from '../models/Lead.js';

// In-memory fallback storage
let mockLeads = [
  {
    _id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '1234567890',
    status: 'New',
    source: 'Website',
    createdAt: new Date().toISOString(),
  },
  {
    _id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    phone: '0987654321',
    status: 'Contacted',
    source: 'Referral',
    createdAt: new Date().toISOString(),
  },
];

const isDbConnected = () => mongoose.connection.readyState === 1;

// @desc    Create a new lead
// @route   POST /api/leads
// @access  Public
const createLead = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      const newLead = {
        _id: Math.random().toString(36).substr(2, 9),
        ...req.body,
        createdAt: new Date().toISOString(),
      };
      mockLeads.push(newLead);
      return res.status(201).json({ success: true, data: newLead });
    }
    const body = { ...req.body };
    if (body.name && !body.fullName) {
      body.fullName = body.name;
    }
    const lead = await Lead.create(body);
    res.status(201).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all leads
// @route   GET /api/leads
// @access  Public
const getLeads = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      let leads = [...mockLeads];
      if (req.query.status) {
        leads = leads.filter(l => l.status === req.query.status);
      }
      return res.status(200).json({ success: true, count: leads.length, data: leads });
    }
    const { status } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    const leads = await Lead.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leads.length,
      data: leads,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Public
const updateLead = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      const index = mockLeads.findIndex(l => l._id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Lead not found' });
      }
      mockLeads[index] = { ...mockLeads[index], ...req.body };
      return res.status(200).json({ success: true, data: mockLeads[index] });
    }
    const updateData = { ...req.body };
    if (updateData.name && !updateData.fullName) {
      updateData.fullName = updateData.name;
    }
    const lead = await Lead.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!lead) {
      const error = new Error(`Lead not found with id of ${req.params.id}`);
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Public
const deleteLead = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      const index = mockLeads.findIndex(l => l._id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Lead not found' });
      }
      mockLeads.splice(index, 1);
      return res.status(200).json({ success: true, data: {} });
    }
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      const error = new Error(`Lead not found with id of ${req.params.id}`);
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get lead stats
// @route   GET /api/leads/stats
// @access  Public
const getLeadStats = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      const stats = {
        totalLeads: mockLeads.length,
        new: mockLeads.filter(l => l.status === 'New').length,
        contacted: mockLeads.filter(l => l.status === 'Contacted').length,
        qualified: mockLeads.filter(l => l.status === 'Qualified').length,
        closed: mockLeads.filter(l => l.status === 'Closed').length,
      };
      return res.status(200).json({ success: true, data: stats });
    }
    const totalLeads = await Lead.countDocuments();
    const newLeads = await Lead.countDocuments({ status: 'New' });
    const contactedLeads = await Lead.countDocuments({ status: 'Contacted' });
    const qualifiedLeads = await Lead.countDocuments({ status: 'Qualified' });
    const closedLeads = await Lead.countDocuments({ status: 'Closed' });

    res.status(200).json({
      success: true,
      data: {
        totalLeads,
        new: newLeads,
        contacted: contactedLeads,
        qualified: qualifiedLeads,
        closed: closedLeads,
      },
    });
  } catch (error) {
    next(error);
  }
};

export {
  createLead,
  getLeads,
  updateLead,
  deleteLead,
  getLeadStats,
};
