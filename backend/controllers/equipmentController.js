import pool from '../db.js'

export const getAllEquipment = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM equipment ORDER BY id DESC')
    res.json(rows)
  } catch (err) {
    console.error('Error fetching equipment:', err)
    res.status(500).json({ message: 'Failed to fetch equipment' })
  }
}

export const createEquipment = async (req, res) => {
  try {
    const { name, type, status, last_cleaned_date } = req.body

    if (!name || !type || !status) {
      return res.status(400).json({ message: 'Name, type, and status are required' })
    }

    const [result] = await pool.query(
      'INSERT INTO equipment (name, type, status, last_cleaned_date) VALUES (?, ?, ?, ?)',
      [name, type, status, last_cleaned_date || null],
    )

    const [rows] = await pool.query('SELECT * FROM equipment WHERE id = ?', [result.insertId])
    res.status(201).json(rows[0])
  } catch (err) {
    console.error('Error creating equipment:', err)
    res.status(500).json({ message: 'Failed to create equipment' })
  }
}

export const updateEquipment = async (req, res) => {
  try {
    const { id } = req.params
    const { name, type, status, last_cleaned_date } = req.body

    if (!name || !type || !status) {
      return res.status(400).json({ message: 'Name, type, and status are required' })
    }

    const [result] = await pool.query(
      'UPDATE equipment SET name = ?, type = ?, status = ?, last_cleaned_date = ? WHERE id = ?',
      [name, type, status, last_cleaned_date || null, id],
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Equipment not found' })
    }

    const [rows] = await pool.query('SELECT * FROM equipment WHERE id = ?', [id])
    res.json(rows[0])
  } catch (err) {
    console.error('Error updating equipment:', err)
    res.status(500).json({ message: 'Failed to update equipment' })
  }
}

export const deleteEquipment = async (req, res) => {
  try {
    const { id } = req.params
    const [result] = await pool.query('DELETE FROM equipment WHERE id = ?', [id])

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Equipment not found' })
    }

    res.json({ message: 'Equipment deleted successfully' })
  } catch (err) {
    console.error('Error deleting equipment:', err)
    res.status(500).json({ message: 'Failed to delete equipment' })
  }
}





