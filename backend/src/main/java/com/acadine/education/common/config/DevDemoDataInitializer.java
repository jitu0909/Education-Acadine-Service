package com.acadine.education.common.config;

import com.acadine.education.batch.BatchEnrollmentService;
import com.acadine.education.batch.entity.Batch;
import com.acadine.education.batch.entity.BatchSubjectTeacher;
import com.acadine.education.batch.repository.BatchRepository;
import com.acadine.education.batch.repository.BatchSubjectTeacherRepository;
import com.acadine.education.common.context.TenantContext;
import com.acadine.education.course.entity.Course;
import com.acadine.education.course.repository.CourseRepository;
import com.acadine.education.notification.entity.TenantNotificationSettings;
import com.acadine.education.notification.repository.TenantNotificationSettingsRepository;
import com.acadine.education.parent.entity.ParentStudentLink;
import com.acadine.education.parent.repository.ParentStudentLinkRepository;
import com.acadine.education.student.entity.Student;
import com.acadine.education.student.repository.StudentRepository;
import com.acadine.education.subject.entity.Subject;
import com.acadine.education.subject.repository.SubjectRepository;
import com.acadine.education.teacher.entity.Teacher;
import com.acadine.education.teacher.repository.TeacherRepository;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

/**
 * Seeds a full demo institute for local H2 runs (Valsad demo flow).
 */
@Component
@Profile("h2")
@Order(2)
@RequiredArgsConstructor
@Slf4j
public class DevDemoDataInitializer implements CommandLineRunner {

    private static final String DEMO_CODE = "EDVEXA-DEMO";

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final BatchRepository batchRepository;
    private final BatchSubjectTeacherRepository batchSubjectTeacherRepository;
    private final BatchEnrollmentService batchEnrollmentService;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final TenantNotificationSettingsRepository notificationSettingsRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (tenantRepository.findByCode(DEMO_CODE).isPresent()) {
            log.info("Demo institute {} already seeded", DEMO_CODE);
            return;
        }

        Tenant tenant = new Tenant();
        tenant.setName("ABC Physics Classes");
        tenant.setCode(DEMO_CODE);
        tenant.setEmail("contact@edvexa.com");
        tenant.setPhone("+91 98765 43210");
        tenant.setAddress("Valsad, Gujarat");
        tenant.setPrimaryColor("#2563EB");
        tenant.setPlanId(1L);
        tenant.setStatus("ACTIVE");
        tenant.setSubscriptionStatus("TRIAL");
        tenant = tenantRepository.save(tenant);

        Long tenantId = tenant.getId();
        TenantContext.setTenantId(tenantId);
        try {
            User admin = saveUser(tenantId, "admin@edvexa.com", "admin123", "Institute", "Admin",
                UserRole.INSTITUTE_ADMIN);

            Course course = new Course();
            course.setName("12th Science — Physics");
            course.setDescription("Board + competitive prep");
            course.setStatus("ACTIVE");
            course = courseRepository.save(course);

            Subject physics = saveSubject(course.getId(), "Physics", "Mechanics, optics, and modern physics");
            Subject chemistry = saveSubject(course.getId(), "Chemistry", "Organic and inorganic chemistry");
            Subject mathematics = saveSubject(course.getId(), "Mathematics", "Calculus and algebra for board exams");

            User teacherUser = saveUser(tenantId, "teacher@edvexa.com", "teacher123", "Rahul", "Sir",
                UserRole.TEACHER);
            Teacher teacher = new Teacher();
            teacher.setName("Rahul Sir — Physics");
            teacher.setEmail("teacher@edvexa.com");
            teacher.setMobile("+91 90000 11111");
            teacher.setQualification("M.Sc Physics");
            teacher.setUserId(teacherUser.getId());
            teacher.setStatus("ACTIVE");
            teacher = teacherRepository.save(teacher);

            Teacher teacherNoLogin = new Teacher();
            teacherNoLogin.setName("Meera Ma'am — Chemistry");
            teacherNoLogin.setEmail("meera@edvexa.com");
            teacherNoLogin.setMobile("+91 90000 44444");
            teacherNoLogin.setQualification("M.Sc Chemistry");
            teacherNoLogin.setStatus("ACTIVE");
            teacherNoLogin = teacherRepository.save(teacherNoLogin);

            Batch batch = new Batch();
            batch.setCourseId(course.getId());
            batch.setName("12th Science — Morning");
            batch.setClassStartTime("08:00 AM");
            batch.setClassEndTime("09:00 AM");
            batch.setStartDate(LocalDate.now().minusMonths(1));
            batch.setEndDate(LocalDate.now().plusMonths(10));
            batch.setStatus("ACTIVE");
            batch = batchRepository.save(batch);

            saveBatchSubjectTeacher(batch.getId(), physics.getId(), teacher.getId());
            saveBatchSubjectTeacher(batch.getId(), chemistry.getId(), teacherNoLogin.getId());
            saveBatchSubjectTeacher(batch.getId(), mathematics.getId(), teacher.getId());

            User studentUser = saveUser(tenantId, "student@edvexa.com", "student123", "Demo", "Student",
                UserRole.STUDENT);
            Student student = new Student();
            student.setName("Aarav Patel");
            student.setMobile("+91 90000 22222");
            student.setParentMobile("+91 90000 33333");
            student.setParentEmail("parent@edvexa.com");
            student.setAdmissionDate(LocalDate.now().minusWeeks(2));
            student.setUserId(studentUser.getId());
            student.setStatus("ACTIVE");
            student = studentRepository.save(student);

            batchEnrollmentService.syncStudentBatch(tenantId, student.getId(), batch.getId());

            User parentUser = saveUser(tenantId, "parent@edvexa.com", "parent123", "Priya", "Patel",
                UserRole.PARENT);
            ParentStudentLink link = new ParentStudentLink();
            link.setParentUserId(parentUser.getId());
            link.setStudentId(student.getId());
            parentStudentLinkRepository.save(link);

            TenantNotificationSettings settings = new TenantNotificationSettings();
            settings.setTenantId(tenantId);
            settings.setSmsEnabled(true);
            settings.setAbsentSmsEnabled(true);
            settings.setEmailEnabled(true);
            settings.setResultNotificationsEnabled(true);
            notificationSettingsRepository.save(settings);

            log.info("========================================");
            log.info(" EDVEXA demo institute seeded (H2)");
            log.info(" Institute: ABC Physics Classes ({})", DEMO_CODE);
            log.info(" Super Admin : superadmin@edvexa.com / admin123");
            log.info(" Institute   : admin@edvexa.com / admin123");
            log.info(" Teacher     : teacher@edvexa.com / teacher123");
            log.info(" Student     : student@edvexa.com / student123");
            log.info(" Parent      : parent@edvexa.com / parent123");
            log.info(" Legacy SA   : superadmin@acadine.com / admin123");
            log.info("========================================");
        } finally {
            TenantContext.clear();
        }
    }

    private User saveUser(
            Long tenantId, String email, String password, String firstName, String lastName, UserRole role) {
        User user = new User();
        user.setTenantId(tenantId);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setRole(role);
        user.setStatus("ACTIVE");
        return userRepository.save(user);
    }

    private Subject saveSubject(Long courseId, String name, String description) {
        Subject subject = new Subject();
        subject.setCourseId(courseId);
        subject.setName(name);
        subject.setDescription(description);
        subject.setStatus("ACTIVE");
        return subjectRepository.save(subject);
    }

    private void saveBatchSubjectTeacher(Long batchId, Long subjectId, Long teacherId) {
        BatchSubjectTeacher row = new BatchSubjectTeacher();
        row.setBatchId(batchId);
        row.setSubjectId(subjectId);
        row.setTeacherId(teacherId);
        row.setStatus("ACTIVE");
        batchSubjectTeacherRepository.save(row);
    }
}
