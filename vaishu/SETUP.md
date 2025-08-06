# Restaurant Management System - Backend Setup Guide

## Prerequisites

1. **XAMPP/WAMP/MAMP** - Local web server with PHP and MySQL
2. **PHP 7.4+** - For modern PHP features
3. **MySQL 5.7+** - Database server
4. **Web Browser** - For testing the application

## Step-by-Step Setup

### 1. Database Setup

1. **Start your local server** (XAMPP/WAMP/MAMP)
2. **Open phpMyAdmin** (usually at `http://localhost/phpmyadmin`)
3. **Create database**:
   - Click "New" to create a new database
   - Name it `restm`
   - Click "Create"

4. **Import database schema**:
   - Select the `restm` database
   - Click "Import" tab
   - Choose the file `database_schema.sql`
   - Click "Go" to import

### 2. File Structure Setup

Ensure your project is in the correct directory:
```
htdocs/
└── vaishu/
    ├── api/
    ├── auth/
    ├── admin/
    ├── css/
    ├── js/
    ├── images/
    ├── config.php
    ├── db.php
    └── ... (other files)
```

### 3. Configuration

1. **Database Configuration**:
   - Open `config.php`
   - Update database credentials if needed:
     ```php
     define('DB_HOST', 'localhost');
     define('DB_USER', 'root');
     define('DB_PASS', '');
     define('DB_NAME', 'restm');
     ```

2. **Site URL Configuration**:
   - Update the site URL in `config.php`:
     ```php
     define('SITE_URL', 'http://localhost/vaishu/');
     ```

### 4. Testing the Setup

1. **Test Database Connection**:
   - Visit `http://localhost/vaishu/db.php`
   - Should show no errors

2. **Test API Endpoints**:
   - Visit `http://localhost/vaishu/api/menu.php`
   - Should return JSON data

3. **Test Admin Login**:
   - Visit `http://localhost/vaishu/admin/login.php`
   - Login with: `admin` / `admin123`

### 5. File Permissions

Ensure these directories are writable:
- `admin/menu_img/` - For menu item images
- `images/` - For general images

### 6. Security Considerations

1. **Change Default Passwords**:
   - Update admin password in database
   - Use strong passwords

2. **Production Settings**:
   - Set `error_reporting(0)` in `config.php`
   - Use HTTPS in production
   - Update database credentials

## API Endpoints

### Menu API
- `GET /api/menu.php` - Get all menu items
- `GET /api/menu.php?category_id=1` - Get menu by category
- `POST /api/menu.php` - Add menu item (admin only)

### Orders API
- `GET /api/orders.php` - Get orders
- `POST /api/orders.php` - Create order
- `PUT /api/orders.php` - Update order status (admin only)

## Database Tables

1. **category** - Food categories
2. **menu** - Menu items
3. **users** - Customer accounts
4. **orders** - Order information
5. **order_items** - Individual items in orders
6. **reservations** - Table reservations
7. **feedback** - Customer feedback
8. **admin_users** - Admin accounts

## Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Check if MySQL is running
   - Verify database credentials
   - Ensure database `restm` exists

2. **404 Errors**:
   - Check file paths
   - Ensure .htaccess is configured (if using Apache)
   - Verify URL rewriting is enabled

3. **Permission Errors**:
   - Check file/directory permissions
   - Ensure web server can write to upload directories

4. **API Errors**:
   - Check browser console for JavaScript errors
   - Verify API endpoints are accessible
   - Check PHP error logs

### Error Logs

- **XAMPP**: `xampp/apache/logs/error.log`
- **WAMP**: `wamp/logs/apache_error.log`
- **MAMP**: `MAMP/logs/apache_error.log`

## Next Steps

1. **Customize the Design**:
   - Modify CSS files in `css/` directory
   - Update images in `images/` directory

2. **Add Features**:
   - Payment gateway integration
   - Email notifications
   - SMS notifications
   - Advanced reporting

3. **Deploy to Production**:
   - Set up production server
   - Configure SSL certificate
   - Update security settings
   - Set up backups

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review PHP error logs
3. Test API endpoints individually
4. Verify database connectivity

## Default Credentials

- **Admin Login**: `admin` / `admin123`
- **Database**: `restm` (no password by default) 