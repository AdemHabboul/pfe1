import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import userService from '../services/userService';
import ConfirmationModal from './ConfirmationModal';
import './UserManagement.css';
import './ConfirmationModal.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userNameToDelete, setUserNameToDelete] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      let userList = [];
      
      if (searchTerm) {
        userList = await userService.searchUsers(searchTerm);
      } else if (filterRole) {
        userList = await userService.getUsersByRole(filterRole);
      } else if (filterStatus) {
        userList = await userService.getUsersByStatus(filterStatus);
      } else {
        userList = await userService.getAllUsers();
      }
      
      setUsers(userList);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleActivateUser = async (userId) => {
    try {
      await userService.activateUser(userId);
      setSuccess('Utilisateur activé avec succès');
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivateUser = async (userId) => {
    try {
      await userService.deactivateUser(userId);
      setSuccess('Utilisateur désactivé avec succès');
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    setUserToDelete(userId);
    setUserNameToDelete(`${user.prenom} ${user.nom}`);
    setShowConfirmation(true);
  };

  const confirmDeleteUser = async () => {
    if (userToDelete === null) return;
    
    try {
      await userService.deleteUser(userToDelete);
      setSuccess('Utilisateur supprimé avec succès');
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Erreur lors de la suppression de l\'utilisateur');
    } finally {
      setShowConfirmation(false);
      setUserToDelete(null);
      setUserNameToDelete('');
    }
  };

  const cancelDeleteUser = () => {
    setShowConfirmation(false);
    setUserToDelete(null);
    setUserNameToDelete('');
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setFilterRole('');
    setFilterStatus('');
  };

  const handleFilterRole = (e) => {
    setFilterRole(e.target.value);
    setSearchTerm('');
    setFilterStatus('');
  };

  const handleFilterStatus = (e) => {
    setFilterStatus(e.target.value);
    setSearchTerm('');
    setFilterRole('');
  };

  const getStatusBadge = (user) => {
    return user.statut ? (
      <span className="status-badge active">Actif</span>
    ) : (
      <span className="status-badge inactive">Inactif</span>
    );
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      'ADMINISTRATEUR': 'admin',
      'MANAGER': 'manager',
      'COLLABORATEUR': 'collaborator'
    };
    return <span className={`role-badge ${roleColors[role] || 'default'}`}>{role}</span>;
  };

  if (loading) {
    return (
      <div className="user-management">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Chargement des utilisateurs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management">
      <div className="management-header">
        <h2>Gestion des Utilisateurs</h2>
        <p className="header-description">
          Gérez les comptes utilisateurs, activez/désactivez des comptes et supervisez les accès
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          <span className="alert-message">{error}</span>
          <button className="alert-close" onClick={() => setError('')}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">✅</span>
          <span className="alert-message">{success}</span>
          <button className="alert-close" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      )}

      <div className="filters-section">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Rechercher par nom, prénom ou email..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <select value={filterRole} onChange={handleFilterRole} className="filter-select">
            <option value="">Tous les rôles</option>
            <option value="ADMINISTRATEUR">Administrateurs</option>
            <option value="MANAGER">Managers</option>
            <option value="COLLABORATEUR">Collaborateurs</option>
          </select>
        </div>

        <div className="filter-group">
          <select value={filterStatus} onChange={handleFilterStatus} className="filter-select">
            <option value="">Tous les statuts</option>
            <option value="true">Actifs</option>
            <option value="false">Inactifs</option>
          </select>
        </div>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Date d'embauche</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="user-row">
                <td>{user.id}</td>
                <td>{user.prenom} {user.nom}</td>
                <td>{user.email}</td>
                <td>{getRoleBadge(user.role)}</td>
                <td>{getStatusBadge(user)}</td>
                <td>{new Date(user.dateEmbauche).toLocaleDateString()}</td>
                <td className="actions-cell">
                  {user.statut ? (
                    <button
                      onClick={() => handleDeactivateUser(user.id)}
                      className="btn btn-warning btn-sm"
                      title="Désactiver l'utilisateur"
                    >
                      Désactiver
                    </button>
                  ) : (
                    <button
                      onClick={() => handleActivateUser(user.id)}
                      className="btn btn-success btn-sm"
                      title="Activer l'utilisateur"
                    >
                      Activer
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    className="btn btn-danger btn-sm"
                    title="Supprimer l'utilisateur"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {users.length === 0 && !loading && (
          <div className="no-users">
            <div className="no-users-icon">👥</div>
            <p>Aucun utilisateur trouvé</p>
          </div>
        )}
      
      <ConfirmationModal
        isOpen={showConfirmation}
        title="Supprimer l'utilisateur"
        message={`Êtes-vous sûr de vouloir supprimer "${userNameToDelete}"? Cette action est irréversible.`}
        confirmText="Supprimer"
        cancelText="Annuler"
        onConfirm={confirmDeleteUser}
        onCancel={cancelDeleteUser}
        type="danger"
      />
      </div>
    </div>
  );
};

export default UserManagement;
