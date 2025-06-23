
// This would be added to adminController.js, but since I can't modify that file,
// I'm documenting what needs to be added to the backend:

/*
Add this route to admin.js:
router.get('/verify-token', authenticateAdmin, adminController.verifyAdminToken);

Add this method to adminController.js:
exports.verifyAdminToken = async (req, res) => {
  try {
    // If we reach here, the authenticateAdmin middleware has already verified the token
    res.json({ valid: true, admin_id: req.admin.id });
  } catch (err) {
    console.error('Token verification error:', err);
    res.status(401).json({ valid: false, error: 'Invalid token' });
  }
};
*/
