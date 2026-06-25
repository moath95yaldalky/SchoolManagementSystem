USE [master];
GO

IF DB_ID(N'SchoolManagementSystemDB') IS NULL
BEGIN
    CREATE DATABASE [SchoolManagementSystemDB];
END
GO

IF DB_ID(N'SchoolManagementSystemLOGDB') IS NULL
BEGIN
    CREATE DATABASE [SchoolManagementSystemLOGDB];
END
GO

ALTER DATABASE [SchoolManagementSystemDB] SET RECOVERY SIMPLE;
ALTER DATABASE [SchoolManagementSystemLOGDB] SET RECOVERY SIMPLE;
GO
