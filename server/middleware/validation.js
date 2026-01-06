export const validateRequest = (validator) => {
  return (req, res, next) => {
    const result = validator(req.body);
    
    if (!result.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: result.error.errors.map(err => ({
          path: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    
    // Replace req.body with validated data
    req.body = result.data;
    next();
  };
};

