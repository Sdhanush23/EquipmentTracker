import './App.css'
import { useEffect, useState } from 'react'

// Fixed options for dropdowns
const EQUIPMENT_TYPES = ['Machine', 'Vessel', 'Tank', 'Mixer']
const EQUIPMENT_STATUS = ['Active', 'Inactive', 'Under Maintenance']

// Simple starting values for the form
const EMPTY_FORM = {
  id: null,
  name: '',
  type: '',
  status: '',
  last_cleaned_date: '',
}

function App() {
  // List of equipment from the API
  const [equipmentList, setEquipmentList] = useState([])
  // Current form values
  const [form, setForm] = useState(EMPTY_FORM)
  // Simple validation messages
  const [errors, setErrors] = useState({})
  // Loading flags
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  // Error from API calls
  const [apiMessage, setApiMessage] = useState('')

  const isEditing = form.id !== null

  // Change this if your backend runs on a different URL
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

  // Load all equipment when the page first loads
  useEffect(() => {
    loadEquipment()
  }, [])

  // GET /api/equipment
  async function loadEquipment() {
    try {
      setIsLoading(true)
      setApiMessage('')
      const response = await fetch(`${API_BASE}/api/equipment`)
      if (!response.ok) {
        throw new Error('Could not load equipment')
      }
      const data = await response.json()
      setEquipmentList(data)
    } catch (err) {
      console.error(err)
      setApiMessage('Error loading equipment from the server.')
    } finally {
      setIsLoading(false)
    }
  }

  // Keep form values in state
  function handleFormChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // Basic front-end validation for required fields and date
  function validateForm() {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Name is required'
    }
    if (!form.type) {
      newErrors.type = 'Type is required'
    }
    if (!form.status) {
      newErrors.status = 'Status is required'
    }

    if (form.last_cleaned_date) {
      const date = new Date(form.last_cleaned_date)
      if (Number.isNaN(date.getTime())) {
        newErrors.last_cleaned_date = 'Date is not valid'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle create and update in one place
  async function handleFormSubmit(event) {
    event.preventDefault()

    if (!validateForm()) return

    const body = {
      name: form.name.trim(),
      type: form.type,
      status: form.status,
      last_cleaned_date: form.last_cleaned_date || null,
    }

    const url = isEditing
      ? `${API_BASE}/api/equipment/${form.id}`
      : `${API_BASE}/api/equipment`
    const method = isEditing ? 'PUT' : 'POST'

    try {
      setIsSaving(true)
      setApiMessage('')

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))
        throw new Error(errorBody.message || 'Failed to save')
      }

      const saved = await response.json()

      // Update local list so we do not have to refetch
      if (isEditing) {
        setEquipmentList((old) => old.map((item) => (item.id === saved.id ? saved : item)))
      } else {
        setEquipmentList((old) => [saved, ...old])
      }

      // Reset form
      setForm(EMPTY_FORM)
      setErrors({})
    } catch (err) {
      console.error(err)
      setApiMessage(err.message || 'Error saving equipment.')
    } finally {
      setIsSaving(false)
    }
  }

  // Fill the form with the selected row to edit
  function startEdit(item) {
    setForm({
      id: item.id,
      name: item.name || '',
      type: item.type || '',
      status: item.status || '',
      last_cleaned_date: item.last_cleaned_date
        ? new Date(item.last_cleaned_date).toISOString().slice(0, 10)
        : '',
    })
    setErrors({})
  }

  // DELETE /api/equipment/:id
  async function deleteItem(id) {
    const confirmed = window.confirm('Delete this equipment item?')
    if (!confirmed) return

    try {
      setApiMessage('')
      const response = await fetch(`${API_BASE}/api/equipment/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}))
        throw new Error(errorBody.message || 'Failed to delete')
      }

      setEquipmentList((old) => old.filter((item) => item.id !== id))

      if (form.id === id) {
        setForm(EMPTY_FORM)
        setErrors({})
      }
    } catch (err) {
      console.error(err)
      setApiMessage(err.message || 'Error deleting equipment.')
    }
  }

  function cancelEdit() {
    setForm(EMPTY_FORM)
    setErrors({})
  }

  return (
    <div className="app-container">

      {apiMessage && <div className="alert alert-error">{apiMessage}</div>}


      {/* Add / Edit form */}
      <section className="form-section">
        <h2>{isEditing ? 'Edit Equipment' : 'Add Equipment'}</h2>

        <form className="equipment-form" onSubmit={handleFormSubmit} noValidate>
          <div className="form-row">
            <label>
              Name<span className="required">*</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleFormChange}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </label>

            <label>
              Type<span className="required">*</span>
              <select name="type" value={form.type} onChange={handleFormChange}>
                <option value="">Select type</option>
                {EQUIPMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.type && <span className="error-text">{errors.type}</span>}
            </label>

            <label>
              Status<span className="required">*</span>
              <select name="status" value={form.status} onChange={handleFormChange}>
                <option value="">Select status</option>
                {EQUIPMENT_STATUS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status && <span className="error-text">{errors.status}</span>}
            </label>

            <label>
              Last Cleaned Date
              <input
                type="date"
                name="last_cleaned_date"
                value={form.last_cleaned_date}
                onChange={handleFormChange}
              />
              {errors.last_cleaned_date && (
                <span className="error-text">{errors.last_cleaned_date}</span>
              )}
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : isEditing ? 'Update' : 'Add'}
            </button>
            {isEditing && (
              <button type="button" className="secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Table */}
      <section className="table-section">
        <div className="table-header">
          <h2>Equipment List</h2>
          {isLoading && <span className="loading-text">Loading...</span>}
        </div>

        {equipmentList.length === 0 && !isLoading ? (
          <p className="empty-text">No equipment yet. Add one using the form above.</p>
        ) : (
          <div className="table-wrapper">
            <table className="equipment-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Last Cleaned</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {equipmentList.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.type}</td>
                    <td>{item.status}</td>
                    <td>
                      {item.last_cleaned_date
                        ? new Date(item.last_cleaned_date).toLocaleDateString()
                        : '-'}
                    </td>
                    <td>
                      <button type="button" onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => deleteItem(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default App
