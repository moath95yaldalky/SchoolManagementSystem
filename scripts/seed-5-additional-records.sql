BEGIN;

INSERT INTO "AspNetRoles" ("Id", "Description", "Name", "NormalizedName", "ConcurrencyStamp")
VALUES
('90000000-0000-0000-0000-000000000001', 'Seed role for additional sample records 01', 'Seed Role 01', 'SEED ROLE 01', 'seed-role-stamp-01'),
('90000000-0000-0000-0000-000000000002', 'Seed role for additional sample records 02', 'Seed Role 02', 'SEED ROLE 02', 'seed-role-stamp-02'),
('90000000-0000-0000-0000-000000000003', 'Seed role for additional sample records 03', 'Seed Role 03', 'SEED ROLE 03', 'seed-role-stamp-03'),
('90000000-0000-0000-0000-000000000004', 'Seed role for additional sample records 04', 'Seed Role 04', 'SEED ROLE 04', 'seed-role-stamp-04'),
('90000000-0000-0000-0000-000000000005', 'Seed role for additional sample records 05', 'Seed Role 05', 'SEED ROLE 05', 'seed-role-stamp-05')
ON CONFLICT DO NOTHING;

INSERT INTO "AspNetUsers" ("Id", "DisplayName", "IsActive", "UserName", "NormalizedUserName", "Email", "NormalizedEmail", "EmailConfirmed", "PasswordHash", "SecurityStamp", "ConcurrencyStamp", "PhoneNumber", "PhoneNumberConfirmed", "TwoFactorEnabled", "LockoutEnd", "LockoutEnabled", "AccessFailedCount")
VALUES
('91000000-0000-0000-0000-000000000001', 'Seed Identity User 01', true, 'seed.identity01@school.local', 'SEED.IDENTITY01@SCHOOL.LOCAL', 'seed.identity01@school.local', 'SEED.IDENTITY01@SCHOOL.LOCAL', true, null, 'seed-user-security-01', 'seed-user-concurrency-01', '+966590000001', false, false, null, true, 0),
('91000000-0000-0000-0000-000000000002', 'Seed Identity User 02', true, 'seed.identity02@school.local', 'SEED.IDENTITY02@SCHOOL.LOCAL', 'seed.identity02@school.local', 'SEED.IDENTITY02@SCHOOL.LOCAL', true, null, 'seed-user-security-02', 'seed-user-concurrency-02', '+966590000002', false, false, null, true, 0),
('91000000-0000-0000-0000-000000000003', 'Seed Identity User 03', true, 'seed.identity03@school.local', 'SEED.IDENTITY03@SCHOOL.LOCAL', 'seed.identity03@school.local', 'SEED.IDENTITY03@SCHOOL.LOCAL', true, null, 'seed-user-security-03', 'seed-user-concurrency-03', '+966590000003', false, false, null, true, 0),
('91000000-0000-0000-0000-000000000004', 'Seed Identity User 04', true, 'seed.identity04@school.local', 'SEED.IDENTITY04@SCHOOL.LOCAL', 'seed.identity04@school.local', 'SEED.IDENTITY04@SCHOOL.LOCAL', true, null, 'seed-user-security-04', 'seed-user-concurrency-04', '+966590000004', false, false, null, true, 0),
('91000000-0000-0000-0000-000000000005', 'Seed Identity User 05', true, 'seed.identity05@school.local', 'SEED.IDENTITY05@SCHOOL.LOCAL', 'seed.identity05@school.local', 'SEED.IDENTITY05@SCHOOL.LOCAL', true, null, 'seed-user-security-05', 'seed-user-concurrency-05', '+966590000005', false, false, null, true, 0)
ON CONFLICT DO NOTHING;

INSERT INTO "AspNetRoleClaims" ("Id", "RoleId", "ClaimType", "ClaimValue")
VALUES
(900001, '90000000-0000-0000-0000-000000000001', 'permission', 'seed.permission.01'),
(900002, '90000000-0000-0000-0000-000000000002', 'permission', 'seed.permission.02'),
(900003, '90000000-0000-0000-0000-000000000003', 'permission', 'seed.permission.03'),
(900004, '90000000-0000-0000-0000-000000000004', 'permission', 'seed.permission.04'),
(900005, '90000000-0000-0000-0000-000000000005', 'permission', 'seed.permission.05')
ON CONFLICT DO NOTHING;

INSERT INTO "AspNetUserClaims" ("Id", "UserId", "ClaimType", "ClaimValue")
VALUES
(900001, '91000000-0000-0000-0000-000000000001', 'seed', 'identity-user-01'),
(900002, '91000000-0000-0000-0000-000000000002', 'seed', 'identity-user-02'),
(900003, '91000000-0000-0000-0000-000000000003', 'seed', 'identity-user-03'),
(900004, '91000000-0000-0000-0000-000000000004', 'seed', 'identity-user-04'),
(900005, '91000000-0000-0000-0000-000000000005', 'seed', 'identity-user-05')
ON CONFLICT DO NOTHING;

INSERT INTO "AspNetUserLogins" ("LoginProvider", "ProviderKey", "ProviderDisplayName", "UserId")
VALUES
('SeedProvider', 'seed-login-01', 'Seed Login 01', '91000000-0000-0000-0000-000000000001'),
('SeedProvider', 'seed-login-02', 'Seed Login 02', '91000000-0000-0000-0000-000000000002'),
('SeedProvider', 'seed-login-03', 'Seed Login 03', '91000000-0000-0000-0000-000000000003'),
('SeedProvider', 'seed-login-04', 'Seed Login 04', '91000000-0000-0000-0000-000000000004'),
('SeedProvider', 'seed-login-05', 'Seed Login 05', '91000000-0000-0000-0000-000000000005')
ON CONFLICT DO NOTHING;

INSERT INTO "AspNetUserRoles" ("UserId", "RoleId")
VALUES
('91000000-0000-0000-0000-000000000001', '90000000-0000-0000-0000-000000000001'),
('91000000-0000-0000-0000-000000000002', '90000000-0000-0000-0000-000000000002'),
('91000000-0000-0000-0000-000000000003', '90000000-0000-0000-0000-000000000003'),
('91000000-0000-0000-0000-000000000004', '90000000-0000-0000-0000-000000000004'),
('91000000-0000-0000-0000-000000000005', '90000000-0000-0000-0000-000000000005')
ON CONFLICT DO NOTHING;

INSERT INTO "AspNetUserTokens" ("UserId", "LoginProvider", "Name", "Value")
VALUES
('91000000-0000-0000-0000-000000000001', 'SeedProvider', 'seed-token-01', 'seed-value-01'),
('91000000-0000-0000-0000-000000000002', 'SeedProvider', 'seed-token-02', 'seed-value-02'),
('91000000-0000-0000-0000-000000000003', 'SeedProvider', 'seed-token-03', 'seed-value-03'),
('91000000-0000-0000-0000-000000000004', 'SeedProvider', 'seed-token-04', 'seed-value-04'),
('91000000-0000-0000-0000-000000000005', 'SeedProvider', 'seed-token-05', 'seed-value-05')
ON CONFLICT DO NOTHING;

INSERT INTO "AcademicYear" (id, name, start_date, end_date, is_current)
VALUES
(900001, 'Seed Academic Year 2027', DATE '2027-01-01', DATE '2027-12-31', false),
(900002, 'Seed Academic Year 2028', DATE '2028-01-01', DATE '2028-12-31', false),
(900003, 'Seed Academic Year 2029', DATE '2029-01-01', DATE '2029-12-31', false),
(900004, 'Seed Academic Year 2030', DATE '2030-01-01', DATE '2030-12-31', false),
(900005, 'Seed Academic Year 2031', DATE '2031-01-01', DATE '2031-12-31', false)
ON CONFLICT DO NOTHING;

INSERT INTO "Role" (id, name, description)
VALUES
(900001, 'Seed Custom Role 01', 'Additional custom role 01'),
(900002, 'Seed Custom Role 02', 'Additional custom role 02'),
(900003, 'Seed Custom Role 03', 'Additional custom role 03'),
(900004, 'Seed Custom Role 04', 'Additional custom role 04'),
(900005, 'Seed Custom Role 05', 'Additional custom role 05')
ON CONFLICT DO NOTHING;

INSERT INTO "User" (id, name, email, password, role_id, status, created_at)
VALUES
(900001, 'Seed User 01', 'seed.user01@school.local', 'Seed#2026!', 900001, 'Active', TIMESTAMPTZ '2026-06-23 08:00:00+03'),
(900002, 'Seed User 02', 'seed.user02@school.local', 'Seed#2026!', 900002, 'Active', TIMESTAMPTZ '2026-06-23 08:05:00+03'),
(900003, 'Seed User 03', 'seed.user03@school.local', 'Seed#2026!', 900003, 'Active', TIMESTAMPTZ '2026-06-23 08:10:00+03'),
(900004, 'Seed User 04', 'seed.user04@school.local', 'Seed#2026!', 900004, 'Active', TIMESTAMPTZ '2026-06-23 08:15:00+03'),
(900005, 'Seed User 05', 'seed.user05@school.local', 'Seed#2026!', 900005, 'Active', TIMESTAMPTZ '2026-06-23 08:20:00+03')
ON CONFLICT DO NOTHING;

INSERT INTO "Room" (id, room_number, name, location, capacity)
VALUES
(900001, 'SR-501', 'Seed Room 501', 'North Wing', 31),
(900002, 'SR-502', 'Seed Room 502', 'North Wing', 32),
(900003, 'SR-503', 'Seed Room 503', 'East Wing', 33),
(900004, 'SR-504', 'Seed Room 504', 'East Wing', 34),
(900005, 'SR-505', 'Seed Room 505', 'South Wing', 35)
ON CONFLICT DO NOTHING;

INSERT INTO "Class" (id, name, description, academic_year_id)
VALUES
(900001, 'Seed Grade 01', 'Additional seeded class 01', 900001),
(900002, 'Seed Grade 02', 'Additional seeded class 02', 900002),
(900003, 'Seed Grade 03', 'Additional seeded class 03', 900003),
(900004, 'Seed Grade 04', 'Additional seeded class 04', 900004),
(900005, 'Seed Grade 05', 'Additional seeded class 05', 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Section" (id, class_id, name, capacity, room_id)
VALUES
(900001, 900001, 'Seed Section A1', 31, 900001),
(900002, 900002, 'Seed Section A2', 32, 900002),
(900003, 900003, 'Seed Section A3', 33, 900003),
(900004, 900004, 'Seed Section A4', 34, 900004),
(900005, 900005, 'Seed Section A5', 35, 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Subject" (id, name, code, description, is_active)
VALUES
(900001, 'Seed Mathematics 01', 'SEED-MATH-01', 'Seeded subject 01', true),
(900002, 'Seed Science 02', 'SEED-SCI-02', 'Seeded subject 02', true),
(900003, 'Seed English 03', 'SEED-ENG-03', 'Seeded subject 03', true),
(900004, 'Seed History 04', 'SEED-HIS-04', 'Seeded subject 04', true),
(900005, 'Seed Technology 05', 'SEED-TEC-05', 'Seeded subject 05', true)
ON CONFLICT DO NOTHING;

INSERT INTO "Teacher" (id, employee_no, first_name, last_name, email, phone, qualification)
VALUES
(900001, 'SEED-EMP-001', 'Seed Teacher', 'One', 'seed.teacher01@school.local', '+966580000001', 'Mathematics'),
(900002, 'SEED-EMP-002', 'Seed Teacher', 'Two', 'seed.teacher02@school.local', '+966580000002', 'Science'),
(900003, 'SEED-EMP-003', 'Seed Teacher', 'Three', 'seed.teacher03@school.local', '+966580000003', 'English'),
(900004, 'SEED-EMP-004', 'Seed Teacher', 'Four', 'seed.teacher04@school.local', '+966580000004', 'History'),
(900005, 'SEED-EMP-005', 'Seed Teacher', 'Five', 'seed.teacher05@school.local', '+966580000005', 'Technology')
ON CONFLICT DO NOTHING;

INSERT INTO "Parent" (id, first_name, last_name, email, phone, address)
VALUES
(900001, 'Seed Guardian', 'One', 'seed.guardian01@school.local', '+966570000001', 'Seed Address 01'),
(900002, 'Seed Guardian', 'Two', 'seed.guardian02@school.local', '+966570000002', 'Seed Address 02'),
(900003, 'Seed Guardian', 'Three', 'seed.guardian03@school.local', '+966570000003', 'Seed Address 03'),
(900004, 'Seed Guardian', 'Four', 'seed.guardian04@school.local', '+966570000004', 'Seed Address 04'),
(900005, 'Seed Guardian', 'Five', 'seed.guardian05@school.local', '+966570000005', 'Seed Address 05')
ON CONFLICT DO NOTHING;

INSERT INTO "Student" (id, admission_no, section_id, first_name, last_name, dob, gender, email, phone)
VALUES
(900001, 'SEED-SMS-2001', 900001, 'Seed Student', 'One', DATE '2014-02-01', 'Female', 'seed.student01@school.local', '+966560000001'),
(900002, 'SEED-SMS-2002', 900002, 'Seed Student', 'Two', DATE '2014-03-02', 'Male', 'seed.student02@school.local', '+966560000002'),
(900003, 'SEED-SMS-2003', 900003, 'Seed Student', 'Three', DATE '2014-04-03', 'Female', 'seed.student03@school.local', '+966560000003'),
(900004, 'SEED-SMS-2004', 900004, 'Seed Student', 'Four', DATE '2014-05-04', 'Male', 'seed.student04@school.local', '+966560000004'),
(900005, 'SEED-SMS-2005', 900005, 'Seed Student', 'Five', DATE '2014-06-05', 'Female', 'seed.student05@school.local', '+966560000005')
ON CONFLICT DO NOTHING;

INSERT INTO "Class_Subject" (class_id, subject_id, academic_year_id)
VALUES
(900001, 900001, 900001),
(900002, 900002, 900002),
(900003, 900003, 900003),
(900004, 900004, 900004),
(900005, 900005, 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Teacher_Subject" (teacher_id, subject_id, academic_year_id)
VALUES
(900001, 900001, 900001),
(900002, 900002, 900002),
(900003, 900003, 900003),
(900004, 900004, 900004),
(900005, 900005, 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Student_Parent" (student_id, parent_id, relationship)
VALUES
(900001, 900001, 'Guardian'),
(900002, 900002, 'Guardian'),
(900003, 900003, 'Guardian'),
(900004, 900004, 'Guardian'),
(900005, 900005, 'Guardian')
ON CONFLICT DO NOTHING;

INSERT INTO "Admission_Application" (id, application_no, applicant_name, guardian_name, email, phone, applied_class_id, application_date, status, notes)
VALUES
(900001, 'SEED-ADM-2026-001', 'Seed Applicant 01', 'Seed Guardian One', 'seed.applicant01@school.local', '+966550000001', 900001, DATE '2026-06-23', 'Pending', 'Additional seeded admission application'),
(900002, 'SEED-ADM-2026-002', 'Seed Applicant 02', 'Seed Guardian Two', 'seed.applicant02@school.local', '+966550000002', 900002, DATE '2026-06-24', 'Pending', 'Additional seeded admission application'),
(900003, 'SEED-ADM-2026-003', 'Seed Applicant 03', 'Seed Guardian Three', 'seed.applicant03@school.local', '+966550000003', 900003, DATE '2026-06-25', 'Reviewed', 'Additional seeded admission application'),
(900004, 'SEED-ADM-2026-004', 'Seed Applicant 04', 'Seed Guardian Four', 'seed.applicant04@school.local', '+966550000004', 900004, DATE '2026-06-26', 'Approved', 'Additional seeded admission application'),
(900005, 'SEED-ADM-2026-005', 'Seed Applicant 05', 'Seed Guardian Five', 'seed.applicant05@school.local', '+966550000005', 900005, DATE '2026-06-27', 'Pending', 'Additional seeded admission application')
ON CONFLICT DO NOTHING;

INSERT INTO "Attendance" (id, student_id, date, status, remarks)
VALUES
(900001, 900001, DATE '2026-06-23', 'Present', 'Seed attendance'),
(900002, 900002, DATE '2026-06-23', 'Present', 'Seed attendance'),
(900003, 900003, DATE '2026-06-23', 'Late', 'Seed attendance'),
(900004, 900004, DATE '2026-06-23', 'Absent', 'Seed attendance'),
(900005, 900005, DATE '2026-06-23', 'Excused', 'Seed attendance')
ON CONFLICT DO NOTHING;

INSERT INTO "Exam" (id, name, class_id, exam_date, total_marks)
VALUES
(900001, 'Seed Midterm 01', 900001, DATE '2026-07-01', 100),
(900002, 'Seed Midterm 02', 900002, DATE '2026-07-02', 100),
(900003, 'Seed Midterm 03', 900003, DATE '2026-07-03', 100),
(900004, 'Seed Midterm 04', 900004, DATE '2026-07-04', 100),
(900005, 'Seed Midterm 05', 900005, DATE '2026-07-05', 100)
ON CONFLICT DO NOTHING;

INSERT INTO "Marks" (id, student_id, exam_id, obtained_marks, grade)
VALUES
(900001, 900001, 900001, 91, 'A'),
(900002, 900002, 900002, 88, 'B+'),
(900003, 900003, 900003, 84, 'B'),
(900004, 900004, 900004, 95, 'A+'),
(900005, 900005, 900005, 79, 'C+')
ON CONFLICT DO NOTHING;

INSERT INTO "Fee_Type" (id, name, description)
VALUES
(900001, 'Seed Activity Fee 01', 'Additional seeded fee type 01'),
(900002, 'Seed Activity Fee 02', 'Additional seeded fee type 02'),
(900003, 'Seed Activity Fee 03', 'Additional seeded fee type 03'),
(900004, 'Seed Activity Fee 04', 'Additional seeded fee type 04'),
(900005, 'Seed Activity Fee 05', 'Additional seeded fee type 05')
ON CONFLICT DO NOTHING;

INSERT INTO "Fee" (id, student_id, fee_type_id, amount, due_date, status)
VALUES
(900001, 900001, 900001, 150.00, DATE '2026-07-10', 'Due'),
(900002, 900002, 900002, 175.00, DATE '2026-07-11', 'Due'),
(900003, 900003, 900003, 200.00, DATE '2026-07-12', 'Paid'),
(900004, 900004, 900004, 225.00, DATE '2026-07-13', 'Due'),
(900005, 900005, 900005, 250.00, DATE '2026-07-14', 'Paid')
ON CONFLICT DO NOTHING;

INSERT INTO "Payment" (id, fee_id, amount, payment_date, mode, transaction_id, receipt_no)
VALUES
(900001, 900001, 150.00, DATE '2026-07-10', 'Card', 'SEED-TXN-001', 'SEED-RCP-001'),
(900002, 900002, 175.00, DATE '2026-07-11', 'Cash', 'SEED-TXN-002', 'SEED-RCP-002'),
(900003, 900003, 200.00, DATE '2026-07-12', 'Bank Transfer', 'SEED-TXN-003', 'SEED-RCP-003'),
(900004, 900004, 225.00, DATE '2026-07-13', 'Card', 'SEED-TXN-004', 'SEED-RCP-004'),
(900005, 900005, 250.00, DATE '2026-07-14', 'Cash', 'SEED-TXN-005', 'SEED-RCP-005')
ON CONFLICT DO NOTHING;

INSERT INTO "Transport_Driver" (id, full_name, phone, license_no, license_expiry, status)
VALUES
(900001, 'Seed Driver 01', '+966540000001', 'SEED-LIC-001', DATE '2028-01-31', 'Active'),
(900002, 'Seed Driver 02', '+966540000002', 'SEED-LIC-002', DATE '2028-02-28', 'Active'),
(900003, 'Seed Driver 03', '+966540000003', 'SEED-LIC-003', DATE '2028-03-31', 'Active'),
(900004, 'Seed Driver 04', '+966540000004', 'SEED-LIC-004', DATE '2028-04-30', 'Active'),
(900005, 'Seed Driver 05', '+966540000005', 'SEED-LIC-005', DATE '2028-05-31', 'Active')
ON CONFLICT DO NOTHING;

INSERT INTO "Transport_Vehicle" (id, vehicle_no, plate_no, model, capacity, status)
VALUES
(900001, 'SEED-BUS-001', 'SEED-PLT-001', 'Coaster 2026', 35, 'Available'),
(900002, 'SEED-BUS-002', 'SEED-PLT-002', 'Coaster 2026', 36, 'Available'),
(900003, 'SEED-BUS-003', 'SEED-PLT-003', 'Coaster 2026', 37, 'Available'),
(900004, 'SEED-BUS-004', 'SEED-PLT-004', 'Coaster 2026', 38, 'Available'),
(900005, 'SEED-BUS-005', 'SEED-PLT-005', 'Coaster 2026', 39, 'Available')
ON CONFLICT DO NOTHING;

INSERT INTO "Transport_Route" (id, route_code, name, vehicle_no, driver_name, driver_phone, capacity, status, vehicle_id, driver_id)
VALUES
(900001, 'SEED-TR-001', 'Seed Route 01', 'SEED-BUS-001', 'Seed Driver 01', '+966540000001', 35, 'Active', 900001, 900001),
(900002, 'SEED-TR-002', 'Seed Route 02', 'SEED-BUS-002', 'Seed Driver 02', '+966540000002', 36, 'Active', 900002, 900002),
(900003, 'SEED-TR-003', 'Seed Route 03', 'SEED-BUS-003', 'Seed Driver 03', '+966540000003', 37, 'Active', 900003, 900003),
(900004, 'SEED-TR-004', 'Seed Route 04', 'SEED-BUS-004', 'Seed Driver 04', '+966540000004', 38, 'Active', 900004, 900004),
(900005, 'SEED-TR-005', 'Seed Route 05', 'SEED-BUS-005', 'Seed Driver 05', '+966540000005', 39, 'Active', 900005, 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Student_Transport" (id, student_id, transport_route_id, pickup_point, dropoff_point, fee_amount, start_date, status)
VALUES
(900001, 900001, 900001, 'Seed Pickup 01', 'Seed Dropoff 01', 300.00, DATE '2026-06-23', 'Active'),
(900002, 900002, 900002, 'Seed Pickup 02', 'Seed Dropoff 02', 325.00, DATE '2026-06-23', 'Active'),
(900003, 900003, 900003, 'Seed Pickup 03', 'Seed Dropoff 03', 350.00, DATE '2026-06-23', 'Active'),
(900004, 900004, 900004, 'Seed Pickup 04', 'Seed Dropoff 04', 375.00, DATE '2026-06-23', 'Active'),
(900005, 900005, 900005, 'Seed Pickup 05', 'Seed Dropoff 05', 400.00, DATE '2026-06-23', 'Active')
ON CONFLICT DO NOTHING;

INSERT INTO "Communication_Message" (id, created_by_user_id, class_id, section_id, transport_route_id, channel, audience, subject, body, recipient_count, status, scheduled_at, sent_at)
VALUES
(900001, 900001, 900001, 900001, 900001, 'Email', 'Parents', 'Seed Communication 01', 'Seed message body 01', 1, 'Scheduled', TIMESTAMPTZ '2026-06-24 08:00:00+03', null),
(900002, 900002, 900002, 900002, 900002, 'SMS', 'Students', 'Seed Communication 02', 'Seed message body 02', 1, 'Sent', TIMESTAMPTZ '2026-06-24 09:00:00+03', TIMESTAMPTZ '2026-06-24 09:05:00+03'),
(900003, 900003, 900003, 900003, 900003, 'Email', 'Teachers', 'Seed Communication 03', 'Seed message body 03', 1, 'Scheduled', TIMESTAMPTZ '2026-06-24 10:00:00+03', null),
(900004, 900004, 900004, 900004, 900004, 'Push', 'All', 'Seed Communication 04', 'Seed message body 04', 1, 'Sent', TIMESTAMPTZ '2026-06-24 11:00:00+03', TIMESTAMPTZ '2026-06-24 11:05:00+03'),
(900005, 900005, 900005, 900005, 900005, 'Email', 'Parents', 'Seed Communication 05', 'Seed message body 05', 1, 'Scheduled', TIMESTAMPTZ '2026-06-24 12:00:00+03', null)
ON CONFLICT DO NOTHING;

INSERT INTO "Communication_Message_Recipient" (id, communication_message_id, student_id, parent_id, teacher_id, user_id, recipient_name, recipient_email, recipient_phone, delivery_status, delivered_at)
VALUES
(900001, 900001, 900001, 900001, null, 900001, 'Seed Guardian One', 'seed.guardian01@school.local', '+966570000001', 'Pending', null),
(900002, 900002, 900002, null, null, 900002, 'Seed Student Two', 'seed.student02@school.local', '+966560000002', 'Delivered', TIMESTAMPTZ '2026-06-24 09:06:00+03'),
(900003, 900003, null, null, 900003, 900003, 'Seed Teacher Three', 'seed.teacher03@school.local', '+966580000003', 'Pending', null),
(900004, 900004, 900004, 900004, null, 900004, 'Seed Guardian Four', 'seed.guardian04@school.local', '+966570000004', 'Delivered', TIMESTAMPTZ '2026-06-24 11:06:00+03'),
(900005, 900005, 900005, 900005, null, 900005, 'Seed Guardian Five', 'seed.guardian05@school.local', '+966570000005', 'Pending', null)
ON CONFLICT DO NOTHING;

INSERT INTO "Library_Book" (id, isbn, title, author, category, copies_total, copies_available, status)
VALUES
(900001, 'SEED-ISBN-001', 'Seed Library Book 01', 'Seed Author 01', 'Science', 5, 4, 'Available'),
(900002, 'SEED-ISBN-002', 'Seed Library Book 02', 'Seed Author 02', 'History', 6, 5, 'Available'),
(900003, 'SEED-ISBN-003', 'Seed Library Book 03', 'Seed Author 03', 'English', 7, 6, 'Available'),
(900004, 'SEED-ISBN-004', 'Seed Library Book 04', 'Seed Author 04', 'Technology', 8, 7, 'Available'),
(900005, 'SEED-ISBN-005', 'Seed Library Book 05', 'Seed Author 05', 'Mathematics', 9, 8, 'Available')
ON CONFLICT DO NOTHING;

INSERT INTO "Library_Loan" (id, book_id, student_id, issue_date, due_date, return_date, status)
VALUES
(900001, 900001, 900001, DATE '2026-06-23', DATE '2026-07-07', null, 'Open'),
(900002, 900002, 900002, DATE '2026-06-23', DATE '2026-07-07', null, 'Open'),
(900003, 900003, 900003, DATE '2026-06-23', DATE '2026-07-07', DATE '2026-06-30', 'Returned'),
(900004, 900004, 900004, DATE '2026-06-23', DATE '2026-07-07', null, 'Open'),
(900005, 900005, 900005, DATE '2026-06-23', DATE '2026-07-07', null, 'Open')
ON CONFLICT DO NOTHING;

INSERT INTO "Notice_Event" (id, created_by_user_id, class_id, section_id, title, category, audience, start_date, end_date, status, description)
VALUES
(900001, 900001, 900001, 900001, 'Seed Notice 01', 'Notice', 'Students', DATE '2026-06-25', DATE '2026-06-25', 'Published', 'Seed notice description 01'),
(900002, 900002, 900002, 900002, 'Seed Event 02', 'Event', 'Parents', DATE '2026-06-26', DATE '2026-06-27', 'Published', 'Seed notice description 02'),
(900003, 900003, 900003, 900003, 'Seed Notice 03', 'Notice', 'Teachers', DATE '2026-06-28', DATE '2026-06-28', 'Draft', 'Seed notice description 03'),
(900004, 900004, 900004, 900004, 'Seed Event 04', 'Event', 'All', DATE '2026-06-29', DATE '2026-06-30', 'Published', 'Seed notice description 04'),
(900005, 900005, 900005, 900005, 'Seed Notice 05', 'Notice', 'Students', DATE '2026-07-01', DATE '2026-07-01', 'Published', 'Seed notice description 05')
ON CONFLICT DO NOTHING;

INSERT INTO "Assignment" (id, assignment_no, title, description, class_id, section_id, subject_id, teacher_id, assigned_date, due_date, total_marks, status)
VALUES
(900001, 'SEED-ASM-001', 'Seed Assignment 01', 'Seed assignment details 01', 900001, 900001, 900001, 900001, DATE '2026-06-23', DATE '2026-07-01', 100, 'Assigned'),
(900002, 'SEED-ASM-002', 'Seed Assignment 02', 'Seed assignment details 02', 900002, 900002, 900002, 900002, DATE '2026-06-23', DATE '2026-07-02', 100, 'Assigned'),
(900003, 'SEED-ASM-003', 'Seed Assignment 03', 'Seed assignment details 03', 900003, 900003, 900003, 900003, DATE '2026-06-23', DATE '2026-07-03', 100, 'Assigned'),
(900004, 'SEED-ASM-004', 'Seed Assignment 04', 'Seed assignment details 04', 900004, 900004, 900004, 900004, DATE '2026-06-23', DATE '2026-07-04', 100, 'Assigned'),
(900005, 'SEED-ASM-005', 'Seed Assignment 05', 'Seed assignment details 05', 900005, 900005, 900005, 900005, DATE '2026-06-23', DATE '2026-07-05', 100, 'Assigned')
ON CONFLICT DO NOTHING;

INSERT INTO "Assignment_Submission" (id, assignment_id, student_id, submitted_at, status, obtained_marks, feedback)
VALUES
(900001, 900001, 900001, TIMESTAMPTZ '2026-06-29 08:00:00+03', 'Submitted', 90, 'Good work'),
(900002, 900002, 900002, TIMESTAMPTZ '2026-06-29 08:10:00+03', 'Submitted', 87, 'Good work'),
(900003, 900003, 900003, null, 'Pending', null, null),
(900004, 900004, 900004, TIMESTAMPTZ '2026-06-29 08:20:00+03', 'Submitted', 94, 'Excellent'),
(900005, 900005, 900005, null, 'Pending', null, null)
ON CONFLICT DO NOTHING;

INSERT INTO "Asset_Category" (id, name, description, depreciation_rate, maintenance_cycle)
VALUES
(900001, 'Seed Asset Category 01', 'Seed asset category 01', 10.00, 180),
(900002, 'Seed Asset Category 02', 'Seed asset category 02', 12.50, 180),
(900003, 'Seed Asset Category 03', 'Seed asset category 03', 15.00, 120),
(900004, 'Seed Asset Category 04', 'Seed asset category 04', 8.00, 365),
(900005, 'Seed Asset Category 05', 'Seed asset category 05', 20.00, 90)
ON CONFLICT DO NOTHING;

INSERT INTO "Asset_Location" (id, name, location_type, building, floor, room_number, responsible_person, responsible_person_id)
VALUES
(900001, 'Seed Asset Location 01', 'School Area', 'A', '1', 'SR-501', 'Seed User 01', 900001),
(900002, 'Seed Asset Location 02', 'School Area', 'A', '2', 'SR-502', 'Seed User 02', 900002),
(900003, 'Seed Asset Location 03', 'School Area', 'B', '1', 'SR-503', 'Seed User 03', 900003),
(900004, 'Seed Asset Location 04', 'School Area', 'B', '2', 'SR-504', 'Seed User 04', 900004),
(900005, 'Seed Asset Location 05', 'School Area', 'C', '1', 'SR-505', 'Seed User 05', 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Asset" (id, asset_code, name, category, brand, model, serial_number, location, assigned_to, status, condition, purchase_date, purchase_cost, current_value, warranty_expiry, next_maintenance_date, supplier, notes, category_id, location_id)
VALUES
(900001, 'SEED-AST-001', 'Seed Laptop 01', 'Seed Asset Category 01', 'Dell', 'Latitude Seed 01', 'SEED-SN-001', 'Seed Asset Location 01', 'Seed User 01', 'Assigned', 'Good', DATE '2026-01-10', 750.00, 690.00, DATE '2028-01-10', DATE '2026-09-10', 'Seed Supplier 01', 'Additional seeded asset', 900001, 900001),
(900002, 'SEED-AST-002', 'Seed Projector 02', 'Seed Asset Category 02', 'Epson', 'Seed EB-02', 'SEED-SN-002', 'Seed Asset Location 02', null, 'Available', 'Good', DATE '2026-02-10', 500.00, 450.00, DATE '2028-02-10', DATE '2026-10-10', 'Seed Supplier 02', 'Additional seeded asset', 900002, 900002),
(900003, 'SEED-AST-003', 'Seed Tablet 03', 'Seed Asset Category 03', 'Apple', 'Seed iPad 03', 'SEED-SN-003', 'Seed Asset Location 03', 'Seed User 03', 'In Use', 'Fair', DATE '2026-03-10', 620.00, 560.00, DATE '2028-03-10', DATE '2026-11-10', 'Seed Supplier 03', 'Additional seeded asset', 900003, 900003),
(900004, 'SEED-AST-004', 'Seed Printer 04', 'Seed Asset Category 04', 'HP', 'Seed Laser 04', 'SEED-SN-004', 'Seed Asset Location 04', null, 'Maintenance', 'Needs Repair', DATE '2026-04-10', 430.00, 390.00, DATE '2028-04-10', DATE '2026-08-15', 'Seed Supplier 04', 'Additional seeded asset', 900004, 900004),
(900005, 'SEED-AST-005', 'Seed Camera 05', 'Seed Asset Category 05', 'Canon', 'Seed Cam 05', 'SEED-SN-005', 'Seed Asset Location 05', 'Seed User 05', 'Assigned', 'Good', DATE '2026-05-10', 980.00, 910.00, DATE '2028-05-10', DATE '2026-12-10', 'Seed Supplier 05', 'Additional seeded asset', 900005, 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Asset_Assignment" (id, asset_id, assigned_to, location_id, assigned_by, assigned_at, expected_return_at, returned_at, return_condition, assigned_to_type, assigned_to_id)
VALUES
(900001, 900001, 'Seed User 01', 900001, 'School Administrator', TIMESTAMPTZ '2026-06-23 09:00:00+03', TIMESTAMPTZ '2026-12-23 09:00:00+03', null, null, 'Staff', 900001),
(900002, 900002, 'Seed User 02', 900002, 'School Administrator', TIMESTAMPTZ '2026-06-23 09:10:00+03', TIMESTAMPTZ '2026-12-23 09:10:00+03', null, null, 'Staff', 900002),
(900003, 900003, 'Seed Student Three', 900003, 'School Administrator', TIMESTAMPTZ '2026-06-23 09:20:00+03', TIMESTAMPTZ '2026-12-23 09:20:00+03', null, null, 'Student', 900003),
(900004, 900004, 'Seed User 04', 900004, 'School Administrator', TIMESTAMPTZ '2026-06-23 09:30:00+03', TIMESTAMPTZ '2026-12-23 09:30:00+03', TIMESTAMPTZ '2026-06-30 09:30:00+03', 'Needs Repair', 'Staff', 900004),
(900005, 900005, 'Seed User 05', 900005, 'School Administrator', TIMESTAMPTZ '2026-06-23 09:40:00+03', TIMESTAMPTZ '2026-12-23 09:40:00+03', null, null, 'Staff', 900005)
ON CONFLICT DO NOTHING;

INSERT INTO "Asset_Document" (id, asset_id, document_type, file_name, file_url, uploaded_by, uploaded_at)
VALUES
(900001, 900001, 'Invoice', 'seed-asset-001-invoice.pdf', '/assets/documents/seed-asset-001-invoice.pdf', 'Seed User 01', TIMESTAMPTZ '2026-06-23 10:00:00+03'),
(900002, 900002, 'Warranty', 'seed-asset-002-warranty.pdf', '/assets/documents/seed-asset-002-warranty.pdf', 'Seed User 02', TIMESTAMPTZ '2026-06-23 10:05:00+03'),
(900003, 900003, 'Photo', 'seed-asset-003-photo.png', '/assets/documents/seed-asset-003-photo.png', 'Seed User 03', TIMESTAMPTZ '2026-06-23 10:10:00+03'),
(900004, 900004, 'Invoice', 'seed-asset-004-invoice.pdf', '/assets/documents/seed-asset-004-invoice.pdf', 'Seed User 04', TIMESTAMPTZ '2026-06-23 10:15:00+03'),
(900005, 900005, 'Warranty', 'seed-asset-005-warranty.pdf', '/assets/documents/seed-asset-005-warranty.pdf', 'Seed User 05', TIMESTAMPTZ '2026-06-23 10:20:00+03')
ON CONFLICT DO NOTHING;

INSERT INTO "Asset_Maintenance" (id, asset_id, issue_title, issue_description, priority, status, reported_at, started_at, completed_at, actual_cost)
VALUES
(900001, 900001, 'Seed Maintenance 01', 'Seed maintenance details 01', 'Low', 'Open', TIMESTAMPTZ '2026-06-23 11:00:00+03', null, null, null),
(900002, 900002, 'Seed Maintenance 02', 'Seed maintenance details 02', 'Medium', 'In Progress', TIMESTAMPTZ '2026-06-23 11:05:00+03', TIMESTAMPTZ '2026-06-24 09:00:00+03', null, null),
(900003, 900003, 'Seed Maintenance 03', 'Seed maintenance details 03', 'High', 'Completed', TIMESTAMPTZ '2026-06-23 11:10:00+03', TIMESTAMPTZ '2026-06-24 09:10:00+03', TIMESTAMPTZ '2026-06-25 15:00:00+03', 85.00),
(900004, 900004, 'Seed Maintenance 04', 'Seed maintenance details 04', 'High', 'Open', TIMESTAMPTZ '2026-06-23 11:15:00+03', null, null, null),
(900005, 900005, 'Seed Maintenance 05', 'Seed maintenance details 05', 'Medium', 'Closed', TIMESTAMPTZ '2026-06-23 11:20:00+03', TIMESTAMPTZ '2026-06-24 09:20:00+03', TIMESTAMPTZ '2026-06-25 15:20:00+03', 120.00)
ON CONFLICT DO NOTHING;

INSERT INTO "Procurement_Vendor" (id, name, contact_person, email, phone, address, status)
VALUES
(900001, 'Seed Vendor 01', 'Seed Contact 01', 'seed.vendor01@supplier.local', '+966530000001', 'Seed Vendor Address 01', 'Active'),
(900002, 'Seed Vendor 02', 'Seed Contact 02', 'seed.vendor02@supplier.local', '+966530000002', 'Seed Vendor Address 02', 'Active'),
(900003, 'Seed Vendor 03', 'Seed Contact 03', 'seed.vendor03@supplier.local', '+966530000003', 'Seed Vendor Address 03', 'Active'),
(900004, 'Seed Vendor 04', 'Seed Contact 04', 'seed.vendor04@supplier.local', '+966530000004', 'Seed Vendor Address 04', 'Active'),
(900005, 'Seed Vendor 05', 'Seed Contact 05', 'seed.vendor05@supplier.local', '+966530000005', 'Seed Vendor Address 05', 'Active')
ON CONFLICT DO NOTHING;

INSERT INTO "Procurement_Request" (id, request_number, title, description, requested_by, requested_date, required_by_date, priority, status, estimated_cost, vendor_id, asset_category_id, asset_id, approved_by, approved_date)
VALUES
(900001, 'SEED-PR-001', 'Seed Procurement Request 01', 'Seed procurement details 01', 'Seed User 01', DATE '2026-06-23', DATE '2026-07-23', 'Normal', 'Pending', 1000.00, 900001, 900001, 900001, null, null),
(900002, 'SEED-PR-002', 'Seed Procurement Request 02', 'Seed procurement details 02', 'Seed User 02', DATE '2026-06-23', DATE '2026-07-24', 'Normal', 'Approved', 1200.00, 900002, 900002, 900002, 'School Administrator', DATE '2026-06-24'),
(900003, 'SEED-PR-003', 'Seed Procurement Request 03', 'Seed procurement details 03', 'Seed User 03', DATE '2026-06-23', DATE '2026-07-25', 'High', 'Pending', 1400.00, 900003, 900003, 900003, null, null),
(900004, 'SEED-PR-004', 'Seed Procurement Request 04', 'Seed procurement details 04', 'Seed User 04', DATE '2026-06-23', DATE '2026-07-26', 'Low', 'Approved', 1600.00, 900004, 900004, 900004, 'School Administrator', DATE '2026-06-24'),
(900005, 'SEED-PR-005', 'Seed Procurement Request 05', 'Seed procurement details 05', 'Seed User 05', DATE '2026-06-23', DATE '2026-07-27', 'Normal', 'Pending', 1800.00, 900005, 900005, 900005, null, null)
ON CONFLICT DO NOTHING;

INSERT INTO "Purchase_Order" (id, order_number, procurement_request_id, vendor_id, order_date, expected_delivery_date, status, total_amount, notes)
VALUES
(900001, 'SEED-PO-001', 900001, 900001, DATE '2026-06-24', DATE '2026-07-15', 'Draft', 1000.00, 'Seed purchase order 01'),
(900002, 'SEED-PO-002', 900002, 900002, DATE '2026-06-24', DATE '2026-07-16', 'Issued', 1200.00, 'Seed purchase order 02'),
(900003, 'SEED-PO-003', 900003, 900003, DATE '2026-06-24', DATE '2026-07-17', 'Draft', 1400.00, 'Seed purchase order 03'),
(900004, 'SEED-PO-004', 900004, 900004, DATE '2026-06-24', DATE '2026-07-18', 'Issued', 1600.00, 'Seed purchase order 04'),
(900005, 'SEED-PO-005', 900005, 900005, DATE '2026-06-24', DATE '2026-07-19', 'Draft', 1800.00, 'Seed purchase order 05')
ON CONFLICT DO NOTHING;

INSERT INTO "Purchase_Order_Item" (id, purchase_order_id, item_name, quantity, unit_cost, line_total)
VALUES
(900001, 900001, 'Seed Order Item 01', 2, 500.00, 1000.00),
(900002, 900002, 'Seed Order Item 02', 3, 400.00, 1200.00),
(900003, 900003, 'Seed Order Item 03', 4, 350.00, 1400.00),
(900004, 900004, 'Seed Order Item 04', 5, 320.00, 1600.00),
(900005, 900005, 'Seed Order Item 05', 6, 300.00, 1800.00)
ON CONFLICT DO NOTHING;

INSERT INTO "Student_Chat_Message" (id, sender_student_id, recipient_student_id, body, sent_at, read_at)
VALUES
(900001, 900001, 900002, 'Seed chat message 01', TIMESTAMPTZ '2026-06-23 12:00:00+03', null),
(900002, 900002, 900003, 'Seed chat message 02', TIMESTAMPTZ '2026-06-23 12:05:00+03', TIMESTAMPTZ '2026-06-23 12:10:00+03'),
(900003, 900003, 900004, 'Seed chat message 03', TIMESTAMPTZ '2026-06-23 12:10:00+03', null),
(900004, 900004, 900005, 'Seed chat message 04', TIMESTAMPTZ '2026-06-23 12:15:00+03', TIMESTAMPTZ '2026-06-23 12:20:00+03'),
(900005, 900005, 900001, 'Seed chat message 05', TIMESTAMPTZ '2026-06-23 12:20:00+03', null)
ON CONFLICT DO NOTHING;

INSERT INTO "Student_Chat_Attachment" (id, message_id, file_name, content_type, size, content, created_at)
VALUES
(900001, 900001, 'seed-chat-attachment-01.txt', 'text/plain', 17, decode('73656564206174746163686d656e74203031', 'hex'), TIMESTAMPTZ '2026-06-23 12:01:00+03'),
(900002, 900002, 'seed-chat-attachment-02.txt', 'text/plain', 17, decode('73656564206174746163686d656e74203032', 'hex'), TIMESTAMPTZ '2026-06-23 12:06:00+03'),
(900003, 900003, 'seed-chat-attachment-03.txt', 'text/plain', 17, decode('73656564206174746163686d656e74203033', 'hex'), TIMESTAMPTZ '2026-06-23 12:11:00+03'),
(900004, 900004, 'seed-chat-attachment-04.txt', 'text/plain', 17, decode('73656564206174746163686d656e74203034', 'hex'), TIMESTAMPTZ '2026-06-23 12:16:00+03'),
(900005, 900005, 'seed-chat-attachment-05.txt', 'text/plain', 17, decode('73656564206174746163686d656e74203035', 'hex'), TIMESTAMPTZ '2026-06-23 12:21:00+03')
ON CONFLICT DO NOTHING;

INSERT INTO "Education_Activity" (id, module, action, entity_type, entity_id, title, details, created_at)
VALUES
(900001, 'Seed', 'Create', 'AcademicYear', 900001, 'Seed Activity 01', 'Added additional seed record batch 01', TIMESTAMPTZ '2026-06-23 13:00:00+03'),
(900002, 'Seed', 'Create', 'Student', 900002, 'Seed Activity 02', 'Added additional seed record batch 02', TIMESTAMPTZ '2026-06-23 13:05:00+03'),
(900003, 'Seed', 'Create', 'Asset', 900003, 'Seed Activity 03', 'Added additional seed record batch 03', TIMESTAMPTZ '2026-06-23 13:10:00+03'),
(900004, 'Seed', 'Create', 'Procurement', 900004, 'Seed Activity 04', 'Added additional seed record batch 04', TIMESTAMPTZ '2026-06-23 13:15:00+03'),
(900005, 'Seed', 'Create', 'Communication', 900005, 'Seed Activity 05', 'Added additional seed record batch 05', TIMESTAMPTZ '2026-06-23 13:20:00+03')
ON CONFLICT DO NOTHING;

DO $$
DECLARE
    item record;
BEGIN
    FOR item IN
        SELECT table_schema, table_name, column_name
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND identity_generation IS NOT NULL
    LOOP
        EXECUTE format(
            'SELECT setval(pg_get_serial_sequence(%L, %L), COALESCE((SELECT MAX(%I) FROM %I.%I), 1), true)',
            format('%I.%I', item.table_schema, item.table_name),
            item.column_name,
            item.column_name,
            item.table_schema,
            item.table_name
        );
    END LOOP;
END $$;

COMMIT;
