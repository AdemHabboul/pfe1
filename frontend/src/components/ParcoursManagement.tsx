import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import parcoursApi, { Parcours, ParcoursRequest, Etape, EtapeRequest } from '../services/parcoursApi';
import './ParcoursManagement.css';

const ParcoursManagement: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [parcoursList, setParcoursList] = useState<Parcours[]>([]);
  const [selectedParcours, setSelectedParcours] = useState<Parcours | null>(null);
  const [etapesList, setEtapesList] = useState<Etape[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showParcoursForm, setShowParcoursForm] = useState(false);
  const [showEtapeForm, setShowEtapeForm] = useState(false);
  const [editingParcours, setEditingParcours] = useState<Parcours | null>(null);
  const [editingEtape, setEditingEtape] = useState<Etape | null>(null);

  // Confirmation modal states
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationType, setConfirmationType] = useState<'parcours' | 'etape'>('parcours');
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [itemName, setItemName] = useState('');

  // Form states
  const [newParcours, setNewParcours] = useState<ParcoursRequest>({
    nom: '',
    description: '',
    categorieCible: '',
    departementCible: '',
    dureeGlobaleEstimee: 30,
    deadlineGlobaleParDefaut: 45,
    statut: 'ACTIF'
  });

  const [newEtape, setNewEtape] = useState<EtapeRequest>({
    nom: '',
    type: 'ADMINISTRATIF',
    dureeEstimee: 1,
    ordreExecution: 1,
    requiertDocument: false,
    parcoursId: 0
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchParcours();
  }, [isAuthenticated, navigate]);

  const fetchParcours = async () => {
    try {
      const parcours = await parcoursApi.getAllParcours();
      setParcoursList(parcours);
      setError(null);
    } catch (error: any) {
      console.error('Error fetching parcours:', error);
      setError('Failed to fetch parcours. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchEtapes = async (parcoursId: number) => {
    try {
      const etapes = await parcoursApi.getEtapesByParcoursId(parcoursId);
      setEtapesList(etapes);
    } catch (error: any) {
      console.error('Error fetching etapes:', error);
    }
  };

  const handleCreateParcours = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingParcours) {
        await parcoursApi.updateParcours(editingParcours.id, newParcours);
        setEditingParcours(null);
      } else {
        await parcoursApi.createParcours(newParcours);
      }
      setShowParcoursForm(false);
      setNewParcours({
        nom: '',
        description: '',
        categorieCible: '',
        departementCible: '',
        dureeGlobaleEstimee: 30,
        deadlineGlobaleParDefaut: 45,
        statut: 'ACTIF'
      });
      fetchParcours();
    } catch (error: any) {
      console.error('Error creating/updating parcours:', error);
      setError('Failed to create/update parcours. Please try again.');
    }
  };

  const handleCreateEtape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParcours) return;
    
    try {
      if (editingEtape) {
        await parcoursApi.updateEtape(editingEtape.id, { 
        ...newEtape, 
        parcoursId: selectedParcours.id,
        requiertDocument: newEtape.requiertDocument || false
      });
        setEditingEtape(null);
      } else {
        const etapeData = { 
        ...newEtape, 
        parcoursId: selectedParcours.id,
        requiertDocument: newEtape.requiertDocument || false
      };
        await parcoursApi.createEtape(etapeData);
      }
      setShowEtapeForm(false);
      setNewEtape({
        nom: '',
        type: 'ADMINISTRATIF',
        dureeEstimee: 1,
        ordreExecution: 1,
        requiertDocument: false,
        parcoursId: 0
      });
      await fetchParcours();
      // Refresh the étapes list for the selected parcours
      if (selectedParcours) {
        await fetchEtapes(selectedParcours.id);
      }
    } catch (error) {
      console.error('Error creating/updating etape:', error);
      setError('Failed to create/update parcours. Please try again.');
    }
  };

  const handleDeleteParcours = async (id: number, name: string) => {
    setConfirmationType('parcours');
    setItemToDelete(id);
    setItemName(name);
    setShowConfirmation(true);
  };

  const handleDeleteEtape = async (id: number, name: string) => {
    setConfirmationType('etape');
    setItemToDelete(id);
    setItemName(name);
    setShowConfirmation(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete === null) return;

    try {
      if (confirmationType === 'parcours') {
        await parcoursApi.deleteParcours(itemToDelete);
        fetchParcours();
      } else {
        await parcoursApi.deleteEtape(itemToDelete);
        if (selectedParcours) {
          fetchEtapes(selectedParcours.id);
        }
      }
    } catch (error: any) {
      console.error(`Error deleting ${confirmationType}:`, error);
      setError(`Failed to delete ${confirmationType}. Please try again.`);
    } finally {
      setShowConfirmation(false);
      setItemToDelete(null);
      setItemName('');
    }
  };

  const cancelDelete = () => {
    setShowConfirmation(false);
    setItemToDelete(null);
    setItemName('');
  };

  const handleSelectParcours = (parcours: Parcours) => {
    setSelectedParcours(parcours);
    fetchEtapes(parcours.id);
  };

  const handleEditParcours = (parcours: Parcours) => {
    setEditingParcours(parcours);
    setNewParcours({
      nom: parcours.nom,
      description: parcours.description || '',
      categorieCible: parcours.categorieCible,
      departementCible: parcours.departementCible,
      dureeGlobaleEstimee: parcours.dureeGlobaleEstimee || 30,
      deadlineGlobaleParDefaut: parcours.deadlineGlobaleParDefaut || 45,
      statut: parcours.statut
    });
    setShowParcoursForm(true);
  };

  const handleEditEtape = (etape: Etape) => {
    setEditingEtape(etape);
    setNewEtape({
      nom: etape.nom,
      type: etape.type,
      dureeEstimee: etape.dureeEstimee || 1,
      ordreExecution: etape.ordreExecution || 1,
      requiertDocument: etape.requiertDocument || false,
      parcoursId: etape.parcoursId
    });
    setShowEtapeForm(true);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="parcours-management">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Parcours & Etapes Management</h1>
          <div className="user-info">
            <span>Welcome, {user?.prenom} {user?.nom}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="management-container">
        {/* Parcours Section */}
        <div className="section">
          <div className="section-header">
            <h2>Parcours</h2>
            <button 
              onClick={() => setShowParcoursForm(true)} 
              className="create-btn"
            >
              Create Parcours
            </button>
          </div>

          <div className="parcours-grid">
            {parcoursList.map(parcours => (
              <div 
                key={parcours.id} 
                className={`parcours-card ${selectedParcours?.id === parcours.id ? 'selected' : ''}`}
                onClick={() => handleSelectParcours(parcours)}
              >
                <h3>{parcours.nom}</h3>
                <p><strong>Category:</strong> {parcours.categorieCible}</p>
                <p><strong>Department:</strong> {parcours.departementCible}</p>
                <p><strong>Status:</strong> <span className={`status ${parcours.statut.toLowerCase()}`}>{parcours.statut}</span></p>
                {parcours.description && <p><strong>Description:</strong> {parcours.description}</p>}
                <div className="card-actions">
                  <button onClick={() => handleEditParcours(parcours)} className="edit-btn">Edit</button>
                  <button onClick={() => handleDeleteParcours(parcours.id, parcours.nom)} className="delete-btn">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Etapes Section */}
        {selectedParcours && (
          <div className="section">
            <div className="section-header">
              <h2>Etapes for {selectedParcours.nom}</h2>
              <button 
                onClick={() => setShowEtapeForm(true)} 
                className="create-btn"
              >
                Create Etape
              </button>
            </div>

            <div className="etapes-list">
              {etapesList.map(etape => (
                <div key={etape.id} className="etape-card">
                  <h4>{etape.nom}</h4>
                  <p><strong>Type:</strong> {etape.type}</p>
                  <p><strong>Duration:</strong> {etape.dureeEstimee} days</p>
                  <p><strong>Order:</strong> {etape.ordreExecution}</p>
                  <div className="card-actions">
                    <button onClick={() => handleEditEtape(etape)} className="edit-btn">Edit</button>
                    <button onClick={() => handleDeleteEtape(etape.id, etape.nom)} className="delete-btn">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Parcours Form Modal */}
      {showParcoursForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingParcours ? 'Edit Parcours' : 'Create New Parcours'}</h3>
            <form onSubmit={handleCreateParcours}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={newParcours.nom}
                  onChange={(e) => setNewParcours({...newParcours, nom: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newParcours.description}
                  onChange={(e) => setNewParcours({...newParcours, description: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Target Category *</label>
                <input
                  type="text"
                  value={newParcours.categorieCible}
                  onChange={(e) => setNewParcours({...newParcours, categorieCible: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Target Department *</label>
                <input
                  type="text"
                  value={newParcours.departementCible}
                  onChange={(e) => setNewParcours({...newParcours, departementCible: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Estimated Duration (days)</label>
                  <input
                    type="number"
                    value={newParcours.dureeGlobaleEstimee}
                    onChange={(e) => setNewParcours({...newParcours, dureeGlobaleEstimee: parseInt(e.target.value)})}
                  />
                </div>
                <div className="form-group">
                  <label>Default Deadline (days)</label>
                  <input
                    type="number"
                    value={newParcours.deadlineGlobaleParDefaut}
                    onChange={(e) => setNewParcours({...newParcours, deadlineGlobaleParDefaut: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={newParcours.statut}
                  onChange={(e) => setNewParcours({...newParcours, statut: e.target.value as 'ACTIF' | 'DESACTIVE'})}
                >
                  <option value="ACTIF">Active</option>
                  <option value="DESACTIVE">Inactive</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-btn">{editingParcours ? 'Update' : 'Create'}</button>
                <button type="button" onClick={() => {
                  setShowParcoursForm(false);
                  setEditingParcours(null);
                  setNewParcours({
                    nom: '',
                    description: '',
                    categorieCible: '',
                    departementCible: '',
                    dureeGlobaleEstimee: 30,
                    deadlineGlobaleParDefaut: 45,
                    statut: 'ACTIF'
                  });
                }} className="cancel-btn">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Etape Form Modal */}
      {showEtapeForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingEtape ? 'Edit Etape' : 'Create New Etape'}</h3>
            <form onSubmit={handleCreateEtape}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={newEtape.nom}
                  onChange={(e) => setNewEtape({...newEtape, nom: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Type *</label>
                <select
                  value={newEtape.type}
                  onChange={(e) => setNewEtape({...newEtape, type: e.target.value as 'ADMINISTRATIF' | 'TECHNIQUE' | 'HUMAIN'})}
                  required
                >
                  <option value="ADMINISTRATIF">Administratif</option>
                  <option value="TECHNIQUE">Technique</option>
                  <option value="HUMAIN">Humain</option>
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Duration (days)</label>
                  <input
                    type="number"
                    value={newEtape.dureeEstimee || ''}
                    onChange={(e) => setNewEtape({...newEtape, dureeEstimee: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Execution Order</label>
                  <input
                    type="number"
                    value={newEtape.ordreExecution || ''}
                    onChange={(e) => setNewEtape({...newEtape, ordreExecution: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    name="requiertDocument"
                    checked={newEtape.requiertDocument || false}
                    onChange={(e) => setNewEtape({...newEtape, requiertDocument: e.target.checked})}
                  />
                  Requires Document Upload
                </label>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="submit-btn">{editingEtape ? 'Update' : 'Create'}</button>
                <button type="button" onClick={() => {
                  setShowEtapeForm(false);
                  setEditingEtape(null);
                  setNewEtape({
                    nom: '',
                    type: 'ADMINISTRATIF',
                    dureeEstimee: 1,
                    ordreExecution: 1,
                    requiertDocument: false,
                    parcoursId: 0
                  });
                }} className="cancel-btn">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {showConfirmation && (
        <div className="confirmation-modal">
          <div className="confirmation-content">
            <div className="confirmation-icon">🗑️</div>
            <h2 className="confirmation-title">
              Delete {confirmationType === 'parcours' ? 'Parcours' : 'Etape'}?
            </h2>
            <p className="confirmation-message">
              Are you sure you want to delete "{itemName}"? This action cannot be undone.
            </p>
            <div className="confirmation-actions">
              <button onClick={confirmDelete} className="confirm-btn">
                Delete
              </button>
              <button onClick={cancelDelete} className="cancel-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParcoursManagement;
