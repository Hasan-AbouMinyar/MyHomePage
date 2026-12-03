import {
  createProject,
  deleteContactMessage,
  deleteProject,
  fetchContactMessages,
  fetchProjects,
  fetchPublicProfileForAdmin,
  removeProjectLogos,
  signProjectLogos,
  updateMessageStatus,
  updateProject,
  updatePublicProfileLinks,
  uploadProjectLogo,
} from '../../lib/supabaseApi';

export const realApi = {
  fetchMessages: fetchContactMessages,
  updateMessageStatus,
  deleteMessage: deleteContactMessage,
  fetchProfile: fetchPublicProfileForAdmin,
  updateLinks: updatePublicProfileLinks,
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  uploadLogo: uploadProjectLogo,
  signLogos: signProjectLogos,
  removeLogos: removeProjectLogos,
};
