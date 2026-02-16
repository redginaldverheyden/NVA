const Joi = require('joi');

const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.pattern.base': 'Wachtwoord moet minimaal 8 tekens, 1 hoofdletter en 1 cijfer bevatten'
    }),
  nickname: Joi.string().min(2).max(50).required(),
  branch_id: Joi.string().uuid().required()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const eventSchema = Joi.object({
  name: Joi.string().min(3).max(200).required(),
  date: Joi.date().min('now').required(),
  start_time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  municipality: Joi.string().max(100).required(),
  postal_code: Joi.string().pattern(/^[0-9]{4}$/).required(),
  street: Joi.string().max(200).required(),
  house_number: Joi.string().max(20).required(),
  branch_id: Joi.string().uuid().required(),
  min_attendees: Joi.number().integer().min(1).max(1000).optional(),
  registration_link: Joi.string().uri().optional(),
  website_link: Joi.string().uri().optional(),
  social_media_link: Joi.string().uri().optional(),
  is_self_organized: Joi.boolean().optional()
});

const rsvpSchema = Joi.object({
  additional_guests: Joi.number().integer().min(0).max(10).default(0)
});

const proposalSchema = Joi.object({
  name: Joi.string().min(3).max(200).required(),
  date: Joi.date().min('now').required(),
  start_time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
  municipality: Joi.string().max(100).required(),
  postal_code: Joi.string().pattern(/^[0-9]{4}$/).required(),
  street: Joi.string().max(200).required(),
  house_number: Joi.string().max(20).required(),
  min_attendees: Joi.number().integer().min(1).max(1000).optional(),
  registration_link: Joi.string().uri().optional(),
  website_link: Joi.string().uri().optional(),
  social_media_link: Joi.string().uri().optional()
});

module.exports = {
  registerSchema,
  loginSchema,
  eventSchema,
  rsvpSchema,
  proposalSchema
};
