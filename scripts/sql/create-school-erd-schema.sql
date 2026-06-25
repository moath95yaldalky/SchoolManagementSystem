SET NOCOUNT ON;
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET ARITHABORT ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET NUMERIC_ROUNDABORT OFF;

BEGIN TRY
    BEGIN TRANSACTION;

    IF OBJECT_ID(N'dbo.AcademicYear', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.AcademicYear
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_AcademicYear PRIMARY KEY,
            name nvarchar(100) NOT NULL,
            start_date date NOT NULL,
            end_date date NOT NULL,
            is_current bit NOT NULL CONSTRAINT DF_AcademicYear_is_current DEFAULT (0)
        );
    END;

    IF OBJECT_ID(N'dbo.Room', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Room
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Room PRIMARY KEY,
            room_number nvarchar(50) NOT NULL,
            name nvarchar(120) NOT NULL,
            location nvarchar(200) NULL,
            capacity int NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.[Class]', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.[Class]
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Class PRIMARY KEY,
            name nvarchar(100) NOT NULL,
            description nvarchar(500) NULL,
            academic_year_id int NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.[Section]', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.[Section]
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Section PRIMARY KEY,
            class_id int NOT NULL,
            name nvarchar(100) NOT NULL,
            capacity int NOT NULL,
            room_id int NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Subject', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Subject
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Subject PRIMARY KEY,
            name nvarchar(150) NOT NULL,
            code nvarchar(50) NOT NULL,
            description nvarchar(500) NULL,
            is_active bit NOT NULL CONSTRAINT DF_Subject_is_active DEFAULT (1)
        );
    END;

    IF OBJECT_ID(N'dbo.Teacher', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Teacher
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Teacher PRIMARY KEY,
            employee_no nvarchar(50) NOT NULL,
            first_name nvarchar(100) NOT NULL,
            last_name nvarchar(100) NOT NULL,
            email nvarchar(256) NULL,
            phone nvarchar(50) NULL,
            qualification nvarchar(200) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Class_Subject', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Class_Subject
        (
            class_id int NOT NULL,
            subject_id int NOT NULL,
            academic_year_id int NOT NULL,
            CONSTRAINT PK_Class_Subject PRIMARY KEY (class_id, subject_id, academic_year_id)
        );
    END;

    IF OBJECT_ID(N'dbo.Teacher_Subject', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Teacher_Subject
        (
            teacher_id int NOT NULL,
            subject_id int NOT NULL,
            academic_year_id int NOT NULL,
            CONSTRAINT PK_Teacher_Subject PRIMARY KEY (teacher_id, subject_id, academic_year_id)
        );
    END;

    IF OBJECT_ID(N'dbo.Student', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Student
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Student PRIMARY KEY,
            admission_no nvarchar(50) NOT NULL,
            section_id int NOT NULL,
            first_name nvarchar(100) NOT NULL,
            last_name nvarchar(100) NOT NULL,
            dob date NULL,
            gender nvarchar(20) NULL,
            email nvarchar(256) NULL,
            phone nvarchar(50) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Parent', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Parent
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Parent PRIMARY KEY,
            first_name nvarchar(100) NOT NULL,
            last_name nvarchar(100) NOT NULL,
            email nvarchar(256) NULL,
            phone nvarchar(50) NULL,
            address nvarchar(500) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Student_Parent', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Student_Parent
        (
            student_id int NOT NULL,
            parent_id int NOT NULL,
            relationship nvarchar(50) NOT NULL,
            CONSTRAINT PK_Student_Parent PRIMARY KEY (student_id, parent_id)
        );
    END;

    IF OBJECT_ID(N'dbo.Attendance', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Attendance
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Attendance PRIMARY KEY,
            student_id int NOT NULL,
            [date] date NOT NULL,
            status nvarchar(30) NOT NULL,
            remarks nvarchar(500) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Exam', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Exam
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Exam PRIMARY KEY,
            name nvarchar(150) NOT NULL,
            class_id int NOT NULL,
            exam_date date NOT NULL,
            total_marks decimal(10,2) NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Marks', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Marks
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Marks PRIMARY KEY,
            student_id int NOT NULL,
            exam_id int NOT NULL,
            obtained_marks decimal(10,2) NOT NULL,
            grade nvarchar(20) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Fee_Type', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Fee_Type
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Fee_Type PRIMARY KEY,
            name nvarchar(100) NOT NULL,
            description nvarchar(500) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Fee', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Fee
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Fee PRIMARY KEY,
            student_id int NOT NULL,
            fee_type_id int NOT NULL,
            amount decimal(18,2) NOT NULL,
            due_date date NOT NULL,
            status nvarchar(30) NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Payment', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Payment
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Payment PRIMARY KEY,
            fee_id int NOT NULL,
            amount decimal(18,2) NOT NULL,
            payment_date date NOT NULL,
            mode nvarchar(50) NOT NULL,
            transaction_id nvarchar(100) NULL,
            receipt_no nvarchar(100) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Admission_Application', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Admission_Application
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Admission_Application PRIMARY KEY,
            application_no nvarchar(50) NOT NULL,
            applicant_name nvarchar(150) NOT NULL,
            guardian_name nvarchar(150) NULL,
            email nvarchar(256) NULL,
            phone nvarchar(50) NULL,
            applied_class_id int NOT NULL,
            application_date date NOT NULL,
            status nvarchar(30) NOT NULL,
            notes nvarchar(500) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Transport_Route', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Transport_Route
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Transport_Route PRIMARY KEY,
            route_code nvarchar(50) NOT NULL,
            name nvarchar(150) NOT NULL,
            vehicle_no nvarchar(50) NULL,
            driver_name nvarchar(150) NULL,
            driver_phone nvarchar(50) NULL,
            capacity int NOT NULL,
            status nvarchar(30) NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Student_Transport', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Student_Transport
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Student_Transport PRIMARY KEY,
            student_id int NOT NULL,
            transport_route_id int NOT NULL,
            pickup_point nvarchar(200) NOT NULL,
            dropoff_point nvarchar(200) NULL,
            fee_amount decimal(18,2) NOT NULL,
            start_date date NOT NULL,
            status nvarchar(30) NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Communication_Message', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Communication_Message
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Communication_Message PRIMARY KEY,
            created_by_user_id int NULL,
            class_id int NULL,
            section_id int NULL,
            transport_route_id int NULL,
            channel nvarchar(30) NOT NULL,
            audience nvarchar(100) NOT NULL,
            subject nvarchar(200) NOT NULL,
            body nvarchar(2000) NOT NULL,
            recipient_count int NOT NULL,
            status nvarchar(30) NOT NULL,
            scheduled_at datetimeoffset(0) NOT NULL,
            sent_at datetimeoffset(0) NULL
        );
    END;

    IF COL_LENGTH(N'dbo.Communication_Message', N'created_by_user_id') IS NULL
        ALTER TABLE dbo.Communication_Message ADD created_by_user_id int NULL;

    IF COL_LENGTH(N'dbo.Communication_Message', N'class_id') IS NULL
        ALTER TABLE dbo.Communication_Message ADD class_id int NULL;

    IF COL_LENGTH(N'dbo.Communication_Message', N'section_id') IS NULL
        ALTER TABLE dbo.Communication_Message ADD section_id int NULL;

    IF COL_LENGTH(N'dbo.Communication_Message', N'transport_route_id') IS NULL
        ALTER TABLE dbo.Communication_Message ADD transport_route_id int NULL;

    IF OBJECT_ID(N'dbo.Communication_Message_Recipient', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Communication_Message_Recipient
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Communication_Message_Recipient PRIMARY KEY,
            communication_message_id int NOT NULL,
            student_id int NULL,
            parent_id int NULL,
            teacher_id int NULL,
            user_id int NULL,
            recipient_name nvarchar(150) NULL,
            recipient_email nvarchar(256) NULL,
            recipient_phone nvarchar(50) NULL,
            delivery_status nvarchar(30) NOT NULL,
            delivered_at datetimeoffset(0) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Library_Book', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Library_Book
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Library_Book PRIMARY KEY,
            isbn nvarchar(50) NOT NULL,
            title nvarchar(200) NOT NULL,
            author nvarchar(150) NULL,
            category nvarchar(100) NULL,
            copies_total int NOT NULL,
            copies_available int NOT NULL,
            status nvarchar(30) NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Library_Loan', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Library_Loan
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Library_Loan PRIMARY KEY,
            book_id int NOT NULL,
            student_id int NOT NULL,
            issue_date date NOT NULL,
            due_date date NOT NULL,
            return_date date NULL,
            status nvarchar(30) NOT NULL
        );
    END;

    IF OBJECT_ID(N'dbo.Notice_Event', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.Notice_Event
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Notice_Event PRIMARY KEY,
            created_by_user_id int NULL,
            class_id int NULL,
            section_id int NULL,
            title nvarchar(200) NOT NULL,
            category nvarchar(80) NOT NULL,
            audience nvarchar(100) NOT NULL,
            start_date date NOT NULL,
            end_date date NOT NULL,
            status nvarchar(30) NOT NULL,
            description nvarchar(1000) NULL
        );
    END;

    IF COL_LENGTH(N'dbo.Notice_Event', N'created_by_user_id') IS NULL
        ALTER TABLE dbo.Notice_Event ADD created_by_user_id int NULL;

    IF COL_LENGTH(N'dbo.Notice_Event', N'class_id') IS NULL
        ALTER TABLE dbo.Notice_Event ADD class_id int NULL;

    IF COL_LENGTH(N'dbo.Notice_Event', N'section_id') IS NULL
        ALTER TABLE dbo.Notice_Event ADD section_id int NULL;

    IF OBJECT_ID(N'dbo.[Role]', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.[Role]
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_Role PRIMARY KEY,
            name nvarchar(100) NOT NULL,
            description nvarchar(500) NULL
        );
    END;

    IF OBJECT_ID(N'dbo.[User]', N'U') IS NULL
    BEGIN
        CREATE TABLE dbo.[User]
        (
            id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_User PRIMARY KEY,
            name nvarchar(150) NOT NULL,
            email nvarchar(256) NOT NULL,
            [password] nvarchar(500) NOT NULL,
            role_id int NOT NULL,
            status nvarchar(30) NOT NULL,
            created_at datetime2(0) NOT NULL CONSTRAINT DF_User_created_at DEFAULT (SYSUTCDATETIME())
        );
    END;

    IF OBJECT_ID(N'dbo.FK_Class_AcademicYear', N'F') IS NULL
        ALTER TABLE dbo.[Class] ADD CONSTRAINT FK_Class_AcademicYear FOREIGN KEY (academic_year_id) REFERENCES dbo.AcademicYear (id);

    IF OBJECT_ID(N'dbo.FK_Section_Class', N'F') IS NULL
        ALTER TABLE dbo.[Section] ADD CONSTRAINT FK_Section_Class FOREIGN KEY (class_id) REFERENCES dbo.[Class] (id);

    IF OBJECT_ID(N'dbo.FK_Section_Room', N'F') IS NULL
        ALTER TABLE dbo.[Section] ADD CONSTRAINT FK_Section_Room FOREIGN KEY (room_id) REFERENCES dbo.Room (id);

    IF OBJECT_ID(N'dbo.FK_Class_Subject_Class', N'F') IS NULL
        ALTER TABLE dbo.Class_Subject ADD CONSTRAINT FK_Class_Subject_Class FOREIGN KEY (class_id) REFERENCES dbo.[Class] (id);

    IF OBJECT_ID(N'dbo.FK_Class_Subject_Subject', N'F') IS NULL
        ALTER TABLE dbo.Class_Subject ADD CONSTRAINT FK_Class_Subject_Subject FOREIGN KEY (subject_id) REFERENCES dbo.Subject (id);

    IF OBJECT_ID(N'dbo.FK_Class_Subject_AcademicYear', N'F') IS NULL
        ALTER TABLE dbo.Class_Subject ADD CONSTRAINT FK_Class_Subject_AcademicYear FOREIGN KEY (academic_year_id) REFERENCES dbo.AcademicYear (id);

    IF OBJECT_ID(N'dbo.FK_Teacher_Subject_Teacher', N'F') IS NULL
        ALTER TABLE dbo.Teacher_Subject ADD CONSTRAINT FK_Teacher_Subject_Teacher FOREIGN KEY (teacher_id) REFERENCES dbo.Teacher (id);

    IF OBJECT_ID(N'dbo.FK_Teacher_Subject_Subject', N'F') IS NULL
        ALTER TABLE dbo.Teacher_Subject ADD CONSTRAINT FK_Teacher_Subject_Subject FOREIGN KEY (subject_id) REFERENCES dbo.Subject (id);

    IF OBJECT_ID(N'dbo.FK_Teacher_Subject_AcademicYear', N'F') IS NULL
        ALTER TABLE dbo.Teacher_Subject ADD CONSTRAINT FK_Teacher_Subject_AcademicYear FOREIGN KEY (academic_year_id) REFERENCES dbo.AcademicYear (id);

    IF OBJECT_ID(N'dbo.FK_Student_Section', N'F') IS NULL
        ALTER TABLE dbo.Student ADD CONSTRAINT FK_Student_Section FOREIGN KEY (section_id) REFERENCES dbo.[Section] (id);

    IF OBJECT_ID(N'dbo.FK_Student_Parent_Student', N'F') IS NULL
        ALTER TABLE dbo.Student_Parent ADD CONSTRAINT FK_Student_Parent_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id);

    IF OBJECT_ID(N'dbo.FK_Student_Parent_Parent', N'F') IS NULL
        ALTER TABLE dbo.Student_Parent ADD CONSTRAINT FK_Student_Parent_Parent FOREIGN KEY (parent_id) REFERENCES dbo.Parent (id);

    IF OBJECT_ID(N'dbo.FK_Attendance_Student', N'F') IS NULL
        ALTER TABLE dbo.Attendance ADD CONSTRAINT FK_Attendance_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id);

    IF OBJECT_ID(N'dbo.FK_Exam_Class', N'F') IS NULL
        ALTER TABLE dbo.Exam ADD CONSTRAINT FK_Exam_Class FOREIGN KEY (class_id) REFERENCES dbo.[Class] (id);

    IF OBJECT_ID(N'dbo.FK_Marks_Student', N'F') IS NULL
        ALTER TABLE dbo.Marks ADD CONSTRAINT FK_Marks_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id);

    IF OBJECT_ID(N'dbo.FK_Marks_Exam', N'F') IS NULL
        ALTER TABLE dbo.Marks ADD CONSTRAINT FK_Marks_Exam FOREIGN KEY (exam_id) REFERENCES dbo.Exam (id);

    IF OBJECT_ID(N'dbo.FK_Fee_Student', N'F') IS NULL
        ALTER TABLE dbo.Fee ADD CONSTRAINT FK_Fee_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id);

    IF OBJECT_ID(N'dbo.FK_Fee_Fee_Type', N'F') IS NULL
        ALTER TABLE dbo.Fee ADD CONSTRAINT FK_Fee_Fee_Type FOREIGN KEY (fee_type_id) REFERENCES dbo.Fee_Type (id);

    IF OBJECT_ID(N'dbo.FK_Payment_Fee', N'F') IS NULL
        ALTER TABLE dbo.Payment ADD CONSTRAINT FK_Payment_Fee FOREIGN KEY (fee_id) REFERENCES dbo.Fee (id);

    IF OBJECT_ID(N'dbo.FK_Admission_Application_Class', N'F') IS NULL
        ALTER TABLE dbo.Admission_Application ADD CONSTRAINT FK_Admission_Application_Class FOREIGN KEY (applied_class_id) REFERENCES dbo.[Class] (id);

    IF OBJECT_ID(N'dbo.FK_Student_Transport_Student', N'F') IS NULL
        ALTER TABLE dbo.Student_Transport ADD CONSTRAINT FK_Student_Transport_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id);

    IF OBJECT_ID(N'dbo.FK_Student_Transport_Route', N'F') IS NULL
        ALTER TABLE dbo.Student_Transport ADD CONSTRAINT FK_Student_Transport_Route FOREIGN KEY (transport_route_id) REFERENCES dbo.Transport_Route (id);

    IF OBJECT_ID(N'dbo.FK_Communication_Message_User', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message ADD CONSTRAINT FK_Communication_Message_User FOREIGN KEY (created_by_user_id) REFERENCES dbo.[User] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Class', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message ADD CONSTRAINT FK_Communication_Message_Class FOREIGN KEY (class_id) REFERENCES dbo.[Class] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Section', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message ADD CONSTRAINT FK_Communication_Message_Section FOREIGN KEY (section_id) REFERENCES dbo.[Section] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Transport_Route', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message ADD CONSTRAINT FK_Communication_Message_Transport_Route FOREIGN KEY (transport_route_id) REFERENCES dbo.Transport_Route (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Recipient_Message', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message_Recipient ADD CONSTRAINT FK_Communication_Message_Recipient_Message FOREIGN KEY (communication_message_id) REFERENCES dbo.Communication_Message (id) ON DELETE CASCADE;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Recipient_Student', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message_Recipient ADD CONSTRAINT FK_Communication_Message_Recipient_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Recipient_Parent', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message_Recipient ADD CONSTRAINT FK_Communication_Message_Recipient_Parent FOREIGN KEY (parent_id) REFERENCES dbo.Parent (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Recipient_Teacher', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message_Recipient ADD CONSTRAINT FK_Communication_Message_Recipient_Teacher FOREIGN KEY (teacher_id) REFERENCES dbo.Teacher (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Communication_Message_Recipient_User', N'F') IS NULL
        ALTER TABLE dbo.Communication_Message_Recipient ADD CONSTRAINT FK_Communication_Message_Recipient_User FOREIGN KEY (user_id) REFERENCES dbo.[User] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Library_Loan_Book', N'F') IS NULL
        ALTER TABLE dbo.Library_Loan ADD CONSTRAINT FK_Library_Loan_Book FOREIGN KEY (book_id) REFERENCES dbo.Library_Book (id);

    IF OBJECT_ID(N'dbo.FK_Library_Loan_Student', N'F') IS NULL
        ALTER TABLE dbo.Library_Loan ADD CONSTRAINT FK_Library_Loan_Student FOREIGN KEY (student_id) REFERENCES dbo.Student (id);

    IF OBJECT_ID(N'dbo.FK_Notice_Event_User', N'F') IS NULL
        ALTER TABLE dbo.Notice_Event ADD CONSTRAINT FK_Notice_Event_User FOREIGN KEY (created_by_user_id) REFERENCES dbo.[User] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Notice_Event_Class', N'F') IS NULL
        ALTER TABLE dbo.Notice_Event ADD CONSTRAINT FK_Notice_Event_Class FOREIGN KEY (class_id) REFERENCES dbo.[Class] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_Notice_Event_Section', N'F') IS NULL
        ALTER TABLE dbo.Notice_Event ADD CONSTRAINT FK_Notice_Event_Section FOREIGN KEY (section_id) REFERENCES dbo.[Section] (id) ON DELETE SET NULL;

    IF OBJECT_ID(N'dbo.FK_User_Role', N'F') IS NULL
        ALTER TABLE dbo.[User] ADD CONSTRAINT FK_User_Role FOREIGN KEY (role_id) REFERENCES dbo.[Role] (id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_AcademicYear_name' AND object_id = OBJECT_ID(N'dbo.AcademicYear'))
        CREATE UNIQUE INDEX UX_AcademicYear_name ON dbo.AcademicYear (name);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Room_room_number' AND object_id = OBJECT_ID(N'dbo.Room'))
        CREATE UNIQUE INDEX UX_Room_room_number ON dbo.Room (room_number);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Class_academic_year_name' AND object_id = OBJECT_ID(N'dbo.[Class]'))
        CREATE UNIQUE INDEX UX_Class_academic_year_name ON dbo.[Class] (academic_year_id, name);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Section_class_name' AND object_id = OBJECT_ID(N'dbo.[Section]'))
        CREATE UNIQUE INDEX UX_Section_class_name ON dbo.[Section] (class_id, name);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Subject_code' AND object_id = OBJECT_ID(N'dbo.Subject'))
        CREATE UNIQUE INDEX UX_Subject_code ON dbo.Subject (code);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Teacher_employee_no' AND object_id = OBJECT_ID(N'dbo.Teacher'))
        CREATE UNIQUE INDEX UX_Teacher_employee_no ON dbo.Teacher (employee_no);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Teacher_email' AND object_id = OBJECT_ID(N'dbo.Teacher'))
        CREATE UNIQUE INDEX UX_Teacher_email ON dbo.Teacher (email) WHERE email IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Student_admission_no' AND object_id = OBJECT_ID(N'dbo.Student'))
        CREATE UNIQUE INDEX UX_Student_admission_no ON dbo.Student (admission_no);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Student_email' AND object_id = OBJECT_ID(N'dbo.Student'))
        CREATE UNIQUE INDEX UX_Student_email ON dbo.Student (email) WHERE email IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Parent_email' AND object_id = OBJECT_ID(N'dbo.Parent'))
        CREATE INDEX IX_Parent_email ON dbo.Parent (email);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Attendance_student_date' AND object_id = OBJECT_ID(N'dbo.Attendance'))
        CREATE UNIQUE INDEX UX_Attendance_student_date ON dbo.Attendance (student_id, [date]);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Marks_student_exam' AND object_id = OBJECT_ID(N'dbo.Marks'))
        CREATE UNIQUE INDEX UX_Marks_student_exam ON dbo.Marks (student_id, exam_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Fee_Type_name' AND object_id = OBJECT_ID(N'dbo.Fee_Type'))
        CREATE UNIQUE INDEX UX_Fee_Type_name ON dbo.Fee_Type (name);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Payment_transaction_id' AND object_id = OBJECT_ID(N'dbo.Payment'))
        CREATE UNIQUE INDEX UX_Payment_transaction_id ON dbo.Payment (transaction_id) WHERE transaction_id IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Payment_receipt_no' AND object_id = OBJECT_ID(N'dbo.Payment'))
        CREATE UNIQUE INDEX UX_Payment_receipt_no ON dbo.Payment (receipt_no) WHERE receipt_no IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Admission_Application_application_no' AND object_id = OBJECT_ID(N'dbo.Admission_Application'))
        CREATE UNIQUE INDEX UX_Admission_Application_application_no ON dbo.Admission_Application (application_no);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Transport_Route_route_code' AND object_id = OBJECT_ID(N'dbo.Transport_Route'))
        CREATE UNIQUE INDEX UX_Transport_Route_route_code ON dbo.Transport_Route (route_code);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Student_Transport_student_route' AND object_id = OBJECT_ID(N'dbo.Student_Transport'))
        CREATE UNIQUE INDEX UX_Student_Transport_student_route ON dbo.Student_Transport (student_id, transport_route_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_scheduled_at' AND object_id = OBJECT_ID(N'dbo.Communication_Message'))
        CREATE INDEX IX_Communication_Message_scheduled_at ON dbo.Communication_Message (scheduled_at);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_created_by_user_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message'))
        CREATE INDEX IX_Communication_Message_created_by_user_id ON dbo.Communication_Message (created_by_user_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_class_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message'))
        CREATE INDEX IX_Communication_Message_class_id ON dbo.Communication_Message (class_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_section_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message'))
        CREATE INDEX IX_Communication_Message_section_id ON dbo.Communication_Message (section_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_transport_route_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message'))
        CREATE INDEX IX_Communication_Message_transport_route_id ON dbo.Communication_Message (transport_route_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_Recipient_message_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message_Recipient'))
        CREATE INDEX IX_Communication_Message_Recipient_message_id ON dbo.Communication_Message_Recipient (communication_message_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_Recipient_student_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message_Recipient'))
        CREATE INDEX IX_Communication_Message_Recipient_student_id ON dbo.Communication_Message_Recipient (student_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_Recipient_parent_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message_Recipient'))
        CREATE INDEX IX_Communication_Message_Recipient_parent_id ON dbo.Communication_Message_Recipient (parent_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_Recipient_teacher_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message_Recipient'))
        CREATE INDEX IX_Communication_Message_Recipient_teacher_id ON dbo.Communication_Message_Recipient (teacher_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Communication_Message_Recipient_user_id' AND object_id = OBJECT_ID(N'dbo.Communication_Message_Recipient'))
        CREATE INDEX IX_Communication_Message_Recipient_user_id ON dbo.Communication_Message_Recipient (user_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Library_Book_isbn' AND object_id = OBJECT_ID(N'dbo.Library_Book'))
        CREATE UNIQUE INDEX UX_Library_Book_isbn ON dbo.Library_Book (isbn);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Library_Loan_book_student_issue' AND object_id = OBJECT_ID(N'dbo.Library_Loan'))
        CREATE INDEX IX_Library_Loan_book_student_issue ON dbo.Library_Loan (book_id, student_id, issue_date);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Notice_Event_start_date' AND object_id = OBJECT_ID(N'dbo.Notice_Event'))
        CREATE INDEX IX_Notice_Event_start_date ON dbo.Notice_Event (start_date);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Notice_Event_created_by_user_id' AND object_id = OBJECT_ID(N'dbo.Notice_Event'))
        CREATE INDEX IX_Notice_Event_created_by_user_id ON dbo.Notice_Event (created_by_user_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Notice_Event_class_id' AND object_id = OBJECT_ID(N'dbo.Notice_Event'))
        CREATE INDEX IX_Notice_Event_class_id ON dbo.Notice_Event (class_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_Notice_Event_section_id' AND object_id = OBJECT_ID(N'dbo.Notice_Event'))
        CREATE INDEX IX_Notice_Event_section_id ON dbo.Notice_Event (section_id);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_Role_name' AND object_id = OBJECT_ID(N'dbo.[Role]'))
        CREATE UNIQUE INDEX UX_Role_name ON dbo.[Role] (name);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'UX_User_email' AND object_id = OBJECT_ID(N'dbo.[User]'))
        CREATE UNIQUE INDEX UX_User_email ON dbo.[User] (email);

    COMMIT TRANSACTION;

    PRINT 'School ERD schema created or already exists.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    THROW;
END CATCH;
