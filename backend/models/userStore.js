const users = [];

module.exports = {
  findByEmail: (email) => {
    return users.find((user) => user.email === email);
  },

  findById: (id) => {
    return users.find((user) => user.id === id);
  },

  create: (userData) => {
    const newUser = {
      id: users.length + 1,
      name: userData.name,
      email: userData.email,
      password: userData.password,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    return newUser;
  },

  // Get all users (without passwords)
  getAll: () => {
    return users.map(({ password, ...user }) => user);
  },
};
