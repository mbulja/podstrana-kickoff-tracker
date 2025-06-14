
const pool = require('../db');

exports.getAllCategories = async () => {
  const result = await pool.query(
    `SELECT * FROM categories ORDER BY name`
  );
  return result.rows;
};

exports.insertCategory = async (categoryName, description) => {
  const result = await pool.query(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [categoryName, description]
  );
  return result.rows[0];
};

exports.updateCategory = async (categoryId, categoryName, description) => {
  const result = await pool.query(
    `UPDATE categories 
     SET name = $1, description = $2
     WHERE category_id = $3
     RETURNING *`,
    [categoryName, description, categoryId]
  );
  return result.rows[0];
};

exports.deleteCategory = async (categoryId) => {
  const result = await pool.query(
    `DELETE FROM categories 
     WHERE category_id = $1
     RETURNING *`,
    [categoryId]
  );
  return result.rows[0];
};

exports.getCategoryById = async (categoryId) => {
  const result = await pool.query(
    `SELECT * FROM categories WHERE category_id = $1`,
    [categoryId]
  );
  return result.rows[0];
};
