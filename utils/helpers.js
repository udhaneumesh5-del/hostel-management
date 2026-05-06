const moment = require('moment');

const formatDate = (date, format = 'DD/MM/YYYY') => {
    return moment(date).format(format);
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
};

const generateReceiptNumber = () => {
    return 'RCP' + Date.now() + Math.floor(Math.random() * 1000);
};

const generateStudentId = () => {
    return 'STU' + Date.now() + Math.floor(Math.random() * 100);
};

const calculateAge = (dateOfBirth) => {
    return moment().diff(moment(dateOfBirth), 'years');
};

const getStatusBadgeClass = (status) => {
    const classes = {
        'active': 'success',
        'inactive': 'danger',
        'pending': 'warning',
        'completed': 'success',
        'cancelled': 'danger',
        'available': 'success',
        'occupied': 'danger',
        'maintenance': 'warning'
    };
    return classes[status] || 'secondary';
};

const paginate = (page, limit, total) => {
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    return {
        page,
        limit,
        offset,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
    };
};

const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

const validatePhone = (phone) => {
    const re = /^[0-9]{10}$/;
    return re.test(phone);
};

module.exports = {
    formatDate,
    formatCurrency,
    generateReceiptNumber,
    generateStudentId,
    calculateAge,
    getStatusBadgeClass,
    paginate,
    validateEmail,
    validatePhone
};