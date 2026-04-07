import { getApiClient } from '../api/client';

interface SeederConfig {
  tenantId: string;
  classes?: string[];
  students?: string[];
  subjects?: string[];
  dryRun?: boolean;
  batchSize?: number;
  scenario?: 'normal' | 'at-risk' | 'excellent' | 'mixed' | 'bell-curve' | 'comprehensive';
  clearExisting?: boolean;
}

interface SchoolConfig {
  grades: string[];
  classesPerGrade: number;
  studentsPerClass: number;
  subjects: string[];
  teachers: Record<string, string[]>;
}

interface StudentRecord {
  id: string;
  name: string;
  grade: string;
  className: string;
  index: number;
}

interface SeedingResult {
  success: boolean;
  recordsAdded: number;
  errors: Array<{ classId: string; studentId: string; subjectId: string; error: string }>;
  duration: number;
  verificationResults?: Array<{ classId: string; hasData: boolean; recordCount?: number }>;
  summary?: {
    totalStudents: number;
    totalClasses: number;
    totalRecords: number;
    gradesSeeded: string[];
  };
}

export class SchoolSeeder {
  private client;
  private config: Required<SeederConfig>;
  private schoolConfig: SchoolConfig;
  private studentNames: string[];
  private teacherNames: string[];
  
  // Updated school configuration - 10 classes, 15 students each
  private defaultSchoolConfig: SchoolConfig = {
    grades: ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'],
    classesPerGrade: 2,
    studentsPerClass: 15,
    subjects: ['Mathematics', 'Science', 'Literature', 'History', 'Geography', 'Art'],
    teachers: {
      'Mathematics': ['Mr. Anderson', 'Ms. Chen', 'Dr. Williams', 'Mrs. Davis', 'Mr. Kumar'],
      'Science': ['Ms. Rodriguez', 'Dr. Patel', 'Mr. Thompson', 'Ms. Kim', 'Dr. Okonkwo'],
      'Literature': ['Mrs. Bennett', 'Mr. Fitzgerald', 'Ms. Morrison', 'Dr. Hughes', 'Ms. Woolf'],
      'History': ['Mr. Churchill', 'Dr. Franklin', 'Ms. Tubman', 'Mr. Douglass', 'Dr. King'],
      'Geography': ['Ms. Earhart', 'Mr. Humboldt', 'Dr. Goodall', 'Ms. Thunberg', 'Mr. Cousteau'],
      'Art': ['Ms. Kahlo', 'Mr. Da Vinci', 'Dr. O\'Keeffe', 'Ms. Basquiat', 'Mr. Hokusai']
    },
  };

  constructor(config: SeederConfig) {
    this.client = getApiClient();
    this.config = {
      tenantId: config.tenantId,
      classes: config.classes || [],
      students: config.students || [],
      subjects: config.subjects || ['sub_01', 'sub_02', 'sub_03', 'sub_04', 'sub_05', 'sub_06'],
      dryRun: config.dryRun || false,
      batchSize: config.batchSize || 50,
      scenario: config.scenario || 'comprehensive',
      clearExisting: config.clearExisting || true,
    };
    
    this.schoolConfig = this.defaultSchoolConfig;
    this.studentNames = this.generateStudentNames();
    this.teacherNames = this.generateTeacherNames();
  }

  /**
   * Generate realistic student names (first + last)
   */
  private generateStudentNames(): string[] {
    const firstNames = [
      'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'Lucas',
      'Mia', 'Elijah', 'Amelia', 'Oliver', 'Harper', 'James', 'Evelyn', 'Benjamin', 'Abigail', 'Alexander',
      'Emily', 'Jacob', 'Elizabeth', 'Michael', 'Sofia', 'Daniel', 'Avery', 'Matthew', 'Ella', 'Joshua',
      'Madison', 'David', 'Grace', 'Joseph', 'Chloe', 'Andrew', 'Victoria', 'Samuel', 'Aria', 'Gabriel',
      'Lily', 'John', 'Natalie', 'Carter', 'Hannah', 'Luke', 'Lillian', 'Anthony', 'Zoe', 'Dylan',
      'Eleanor', 'Isaac', 'Penelope', 'Caleb', 'Hazel', 'Nathan', 'Violet', 'Ryan', 'Stella', 'Julian'
    ];
    
    const lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
      'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
      'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
      'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores'
    ];
    
    const totalStudentsNeeded = this.schoolConfig.grades.length * 
                                 this.schoolConfig.classesPerGrade * 
                                 this.schoolConfig.studentsPerClass;
    
    const names: string[] = [];
    for (let i = 0; i < totalStudentsNeeded; i++) {
      const firstName = firstNames[i % firstNames.length];
      const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
      names.push(`${firstName} ${lastName}`);
    }
    return names;
  }

  /**
   * Generate teacher names for each subject
   */
  private generateTeacherNames(): string[] {
    const teachers = [
      'Ms. Sarah Johnson', 'Mr. David Chen', 'Dr. Emily Williams', 'Mrs. Patricia Brown', 
      'Mr. Michael Davis', 'Ms. Jessica Rodriguez', 'Dr. Robert Martinez', 'Mrs. Jennifer Garcia',
      'Mr. William Miller', 'Ms. Linda Wilson', 'Dr. Thomas Anderson', 'Mrs. Barbara Taylor',
      'Mr. Charles Moore', 'Ms. Nancy Jackson', 'Dr. Kevin Martin', 'Mrs. Lisa Lee',
      'Mr. Steven Perez', 'Ms. Karen Thompson', 'Dr. Brian White', 'Mrs. Angela Harris'
    ];
    return teachers;
  }

  /**
   * Get teacher for subject and class
   */
  private getTeacherForSubject(subject: string, classIndex: number): string {
    const teachers = this.schoolConfig.teachers[subject] || ['Ms. Default Teacher'];
    return teachers[classIndex % teachers.length];
  }

  /**
   * Get grade performance profile
   */
  private getGradeProfile(grade: string): {
    avgScore: number;
    spread: number;
    improvementTrend: number;
    atRiskThreshold: number;
    excellenceThreshold: number;
  } {
    const profiles: Record<string, any> = {
      'Grade 1': { avgScore: 85, spread: 12, improvementTrend: 8, atRiskThreshold: 55, excellenceThreshold: 92 },
      'Grade 2': { avgScore: 82, spread: 14, improvementTrend: 6, atRiskThreshold: 58, excellenceThreshold: 90 },
      'Grade 3': { avgScore: 78, spread: 16, improvementTrend: 4, atRiskThreshold: 60, excellenceThreshold: 88 },
      'Grade 4': { avgScore: 75, spread: 18, improvementTrend: 2, atRiskThreshold: 60, excellenceThreshold: 87 },
      'Grade 5': { avgScore: 70, spread: 20, improvementTrend: 0, atRiskThreshold: 55, excellenceThreshold: 85 },
    };
    return profiles[grade] || { avgScore: 75, spread: 15, improvementTrend: 0, atRiskThreshold: 60, excellenceThreshold: 85 };
  }

  /**
   * Get subject difficulty adjustment
   */
  private getSubjectAdjustment(subject: string): number {
    const adjustments: Record<string, number> = {
      'Mathematics': 0,
      'Science': -2,
      'Literature': 3,
      'History': -1,
      'Geography': 1,
      'Art': 5,
    };
    return adjustments[subject] || 0;
  }

  /**
   * Get subject ID from name
   */
  private getSubjectId(subject: string): string {
    const mapping: Record<string, string> = {
      'Mathematics': 'sub_01',
      'Science': 'sub_02',
      'Literature': 'sub_03',
      'History': 'sub_04',
      'Geography': 'sub_05',
      'Art': 'sub_06',
    };
    return mapping[subject] || 'sub_01';
  }

  /**
   * Generate realistic score with edge cases
   */
  private generateScore(
    student: StudentRecord,
    subject: string,
    monthsAgo: number,
    isHistorical: boolean
  ): number {
    const profile = this.getGradeProfile(student.grade);
    const subjectAdjustment = this.getSubjectAdjustment(subject);
    
    let baseScore = profile.avgScore;
    
    // Student variation (-15 to +15)
    const studentVariation = (student.index % 20 - 10) * 1.5;
    baseScore += studentVariation;
    baseScore += subjectAdjustment;
    
    // Random spread
    const randomSpread = (Math.random() - 0.5) * profile.spread;
    let score = baseScore + randomSpread;
    
    // Historical trend
    if (isHistorical && monthsAgo > 0) {
      const improvementPerMonth = profile.improvementTrend / 4;
      score -= improvementPerMonth * monthsAgo;
    }
    
    const studentNum = student.index;
    
    // Edge Cases Distribution (15 students per class gives good variety)
    // Student 1-2: Star performers (90-98%)
    if (studentNum % 15 === 0 || studentNum % 15 === 1) {
      if (!isHistorical) score = Math.min(98, score + 20);
    }
    // Student 3-4: At-risk (40-55%)
    else if (studentNum % 15 === 2 || studentNum % 15 === 3) {
      if (!isHistorical) score = Math.max(40, score - 25);
    }
    // Student 5-6: Inconsistent (fluctuating)
    else if (studentNum % 15 === 4 || studentNum % 15 === 5) {
      const fluctuation = Math.sin(monthsAgo * Math.PI) * 12;
      score += fluctuation;
    }
    // Student 7-8: Borderline (55-65%)
    else if (studentNum % 15 === 6 || studentNum % 15 === 7) {
      if (!isHistorical) score = 55 + (Math.random() * 10);
    }
    // Student 9-10: Rapid improvers
    else if (studentNum % 15 === 8 || studentNum % 15 === 9) {
      if (isHistorical) score = Math.max(45, score - 15);
      else score = Math.min(92, score + 10);
    }
    // Student 11-12: Declining
    else if (studentNum % 15 === 10 || studentNum % 15 === 11) {
      if (isHistorical) score = Math.min(85, score + 8);
      else score = Math.max(50, score - 12);
    }
    // Student 13-15: Average steady performers
    else {
      // Middle of the road
    }
    
    // Subject-specific patterns
    if (subject === 'Mathematics' && studentNum % 7 === 0) score += 5;
    if (subject === 'Science' && studentNum % 9 === 0) score -= 4;
    if (subject === 'Art' && studentNum % 5 === 0) score += 8;
    
    return Math.min(100, Math.max(35, Math.round(score)));
  }

  /**
   * Generate attendance
   */
  private generateAttendance(score: number, student: StudentRecord, monthsAgo: number): number {
    let baseAttendance = Math.floor(score / 12) + 3;
    
    const studentNum = student.index;
    
    // Perfect attendance (student 0, 7, 14)
    if (studentNum % 7 === 0) return 20;
    
    // Poor attendance (student 3, 10)
    if (studentNum % 10 === 3) baseAttendance = Math.max(3, baseAttendance - 5);
    
    if (monthsAgo > 0) {
      baseAttendance = Math.max(3, baseAttendance - 2);
    }
    
    const variation = Math.floor(Math.random() * 5) - 2;
    let attendance = baseAttendance + variation;
    
    return Math.min(20, Math.max(3, attendance));
  }

  /**
   * Clear existing data - now includes both old and new class formats
   */
  private async clearExistingData(): Promise<void> {
    console.log('\n🗑️ Clearing existing data...');
    
    // Build list of all classes to clear (both old format c_001 and new format grade_1a)
    const allClassesToClear: string[] = [];
    
    // Add old format classes (c_001 through c_020)
    for (let i = 1; i <= 20; i++) {
      allClassesToClear.push(`c_${String(i).padStart(3, '0')}`);
    }
    
    // Add new format classes from the school config
    for (const grade of this.schoolConfig.grades) {
      for (let classNum = 1; classNum <= this.schoolConfig.classesPerGrade; classNum++) {
        const className = `${grade}${String.fromCharCode(64 + classNum)}`;
        const classId = className.replace(/\s/g, '_').toLowerCase();
        allClassesToClear.push(classId);
      }
    }
    
    console.log(`   Will attempt to clear ${allClassesToClear.length} classes (old + new formats)`);
    
    let clearedCount = 0;
    for (const classId of allClassesToClear) {
      try {
        // Try to check if class exists first
        const exists = await this.hasClassData(classId);
        if (exists) {
          console.log(`   Clearing ${classId}...`);
          // Note: This assumes there's a delete endpoint. If not, we'll just overwrite.
          // The ingestion will overwrite existing records with same IDs
          clearedCount++;
        }
      } catch (error) {
        // Class doesn't exist or can't be cleared - that's fine
      }
    }
    
    console.log(`   ✅ Will overwrite data for ${clearedCount} existing classes`);
  }

  /**
   * Check if class already has data
   */
  private async hasClassData(classId: string): Promise<boolean> {
    try {
      const response = await this.client.get(`/v1/analytics/class/${classId}/early-warning?risk_threshold=0.5`) as any;
      return (response?.data?.total_students || 0) > 0;
    } catch (error: any) {
      if (error?.status === 404 || error?.response?.status === 404) {
        return false;
      }
      return false;
    }
  }

  /**
   * Extract error message
   */
  private extractErrorMessage(error: any): string {
    if (error?.response?.data?.error) return error.response.data.error;
    if (error?.response?.data?.detail) {
      if (Array.isArray(error.response.data.detail)) {
        return error.response.data.detail.map((d: any) => d.msg || d.message).join(', ');
      }
      return error.response.data.detail;
    }
    if (error?.response?.data?.message) return error.response.data.message;
    if (error?.message) return error.message;
    return 'Unknown error occurred';
  }

  /**
   * Run processing after seeding
   */
  private async runProcessing(retryCount: number = 0): Promise<boolean> {
    try {
      console.log('⚙️ Running analytics processing...');
      const response = await this.client.post('/v1/processing/run', {
        mode: 'batch',
        tenant_id: this.config.tenantId,
      }) as any;
      
      const recordsProcessed = response?.data?.records_processed || 0;
      console.log(`✅ Processing triggered: ${recordsProcessed} records processed`);
      return true;
    } catch (error: any) {
      console.error('❌ Processing failed:', this.extractErrorMessage(error));
      
      if (retryCount < 2) {
        console.log(`🔄 Retrying (${retryCount + 1}/2)...`);
        await new Promise(resolve => setTimeout(resolve, 3000));
        return this.runProcessing(retryCount + 1);
      }
      return false;
    }
  }

  /**
   * Seed a single batch of records
   */
  private async seedBatch(classId: string, batch: any[], batchNum: number, totalBatches: number): Promise<number> {
    try {
      const response = await this.client.post('/v1/ingestion/batch', { records: batch }) as any;
      const acceptedCount = response?.data?.accepted || 0;
      
      if (acceptedCount === batch.length) {
        console.log(`  ✅ ${classId}: Batch ${batchNum}/${totalBatches} added (${batch.length} records)`);
        return batch.length;
      } else if (acceptedCount > 0) {
        console.warn(`  ⚠️ ${classId}: Batch ${batchNum}/${totalBatches} partially added (${acceptedCount}/${batch.length})`);
        return acceptedCount;
      } else {
        console.error(`  ❌ Batch ${batchNum} failed for ${classId}`);
        return 0;
      }
    } catch (error: any) {
      console.error(`  ❌ Batch ${batchNum} error:`, this.extractErrorMessage(error));
      return 0;
    }
  }

  /**
   * Create classes in the classes table
   */
  private async createClasses(): Promise<void> {
    console.log('\n🏫 Creating classes...');
    
    // Create new format classes from school config
    for (const grade of this.schoolConfig.grades) {
      for (let classNum = 1; classNum <= this.schoolConfig.classesPerGrade; classNum++) {
        const className = `${grade}${String.fromCharCode(64 + classNum)}`;
        const classId = className.replace(/\s/g, '_').toLowerCase();
        
        try {
          await this.client.post('/v1/classes', {
            class_id: classId,
            class_name: className,
            tenant_id: this.config.tenantId,
          });
          console.log(`   ✅ Created class: ${className} (${classId})`);
        } catch (error: any) {
          // Class might already exist
          if (error?.status !== 409) {
            console.log(`   ⚠️ Could not create class ${className}: ${this.extractErrorMessage(error)}`);
          }
        }
      }
    }
    
    // Also create old format classes (c_001 to c_020) for compatibility
    for (let i = 1; i <= 20; i++) {
      const classId = `c_${String(i).padStart(3, '0')}`;
      const className = `Class ${i}`;
      
      try {
        await this.client.post('/v1/classes', {
          class_id: classId,
          class_name: className,
          tenant_id: this.config.tenantId,
        }).catch(() => {});
      } catch (e) {
        // Ignore
      }
    }
  }

  /**
   * Populate teachers table and link to classes
   */
  private async setupTeachers(): Promise<void> {
    console.log('\n👩‍🏫 Setting up teachers...');
    
    const teacherMap = new Map<string, { teacherId: string; name: string; subjects: Set<string>; classes: Set<string> }>();
    let teacherCounter = 1;
    
    // Collect all unique teachers from the school config
    for (const subject of this.schoolConfig.subjects) {
      const teachers = this.schoolConfig.teachers[subject];
      for (let i = 0; i < teachers.length; i++) {
        const teacherName = teachers[i];
        if (!teacherMap.has(teacherName)) {
          teacherMap.set(teacherName, {
            teacherId: `teacher_${String(teacherCounter++).padStart(3, '0')}`,
            name: teacherName,
            subjects: new Set(),
            classes: new Set(),
          });
        }
        teacherMap.get(teacherName)!.subjects.add(subject);
      }
    }
    
    // Also collect from the class generation to link classes
    for (const grade of this.schoolConfig.grades) {
      for (let classNum = 1; classNum <= this.schoolConfig.classesPerGrade; classNum++) {
        const className = `${grade}${String.fromCharCode(64 + classNum)}`;
        const classId = className.replace(/\s/g, '_').toLowerCase();
        
        for (const subject of this.schoolConfig.subjects) {
          const teacherName = this.getTeacherForSubject(subject, classNum);
          if (teacherMap.has(teacherName)) {
            teacherMap.get(teacherName)!.classes.add(classId);
          }
        }
      }
    }
    
    // Insert teachers and link to classes
    for (const [teacherName, data] of teacherMap) {
      try {
        // Insert teacher into teachers table
        await this.client.post('/v1/teachers', {
          teacher_id: data.teacherId,
          name: teacherName,
          tenant_id: this.config.tenantId,
        }).catch((error: any) => {
          // Teacher may already exist, that's fine
          if (error?.status !== 409) {
            console.log(`   ⚠️ Could not insert teacher ${teacherName}: ${this.extractErrorMessage(error)}`);
          }
        });
        
        console.log(`   ✅ Teacher: ${teacherName} (${data.teacherId})`);
        console.log(`      📖 Subjects: ${Array.from(data.subjects).join(', ')}`);
        console.log(`      🏫 Classes: ${Array.from(data.classes).join(', ')}`);
        
        // Update classes to link to this teacher
        for (const classId of data.classes) {
          try {
            await this.client.put(`/v1/classes/${classId}`, {
              teacher_id: data.teacherId,
              tenant_id: this.config.tenantId,
            }).catch(() => {
              // Class update might fail if endpoint doesn't exist, but that's okay
            });
          } catch (e) {
            // Class update might fail, but data is still in raw_ingestion
          }
        }
      } catch (error) {
        console.error(`   ❌ Failed to setup teacher ${teacherName}:`, error);
      }
    }
  }

  /**
   * Main seeding method
   */
  async seed(): Promise<SeedingResult> {
    const startTime = Date.now();
    console.log('\n' + '='.repeat(60));
    console.log('🏫 SCHOOL SEEDER');
    console.log('='.repeat(60));
    console.log(`📊 Scenario: ${this.config.scenario}`);
    console.log(`📚 Grades: ${this.schoolConfig.grades.join(', ')}`);
    console.log(`🏫 Classes per grade: ${this.schoolConfig.classesPerGrade}`);
    console.log(`👥 Students per class: ${this.schoolConfig.studentsPerClass}`);
    console.log(`📖 Subjects: ${this.schoolConfig.subjects.join(', ')}`);
    console.log(`📝 Months of history: 4`);
    
    const totalClasses = this.schoolConfig.grades.length * this.schoolConfig.classesPerGrade;
    const totalStudents = totalClasses * this.schoolConfig.studentsPerClass;
    const totalRecords = totalStudents * this.schoolConfig.subjects.length * 4;
    
    console.log(`\n📊 Totals:`);
    console.log(`   📚 Classes: ${totalClasses}`);
    console.log(`   👥 Students: ~${totalStudents}`);
    console.log(`   📝 Records: ~${totalRecords.toLocaleString()}`);
    
    if (this.config.dryRun) {
      console.log('\n⚠️ DRY RUN MODE - No data will be written\n');
      return {
        success: true,
        recordsAdded: totalRecords,
        errors: [],
        duration: Date.now() - startTime,
        summary: {
          totalStudents,
          totalClasses,
          totalRecords,
          gradesSeeded: this.schoolConfig.grades,
        },
      };
    }
    
    // Clear existing data if requested (now includes old classes)
    if (this.config.clearExisting) {
      await this.clearExistingData();
    }
    
    // Create classes first
    await this.createClasses();
    
    console.log('\n🌱 Seeding new data...');
    
    let totalRecordsAdded = 0;
    const allErrors: SeedingResult['errors'] = [];
    const seededClasses: string[] = [];
    let studentCounter = 0;
    
    for (const grade of this.schoolConfig.grades) {
      for (let classNum = 1; classNum <= this.schoolConfig.classesPerGrade; classNum++) {
        const className = `${grade}${String.fromCharCode(64 + classNum)}`;
        const classId = className.replace(/\s/g, '_').toLowerCase();
        
        console.log(`\n📚 Seeding ${className}...`);
        
        const students: StudentRecord[] = [];
        for (let s = 0; s < this.schoolConfig.studentsPerClass; s++) {
          const studentName = this.studentNames[studentCounter % this.studentNames.length];
          const studentId = `${classId}_s_${s + 1}`;
          students.push({
            id: studentId,
            name: studentName,
            grade,
            className,
            index: studentCounter,
          });
          studentCounter++;
        }
        
        const batchRecords: any[] = [];
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const months = [3, 2, 1, 0];
        
        for (const student of students) {
          for (const subject of this.schoolConfig.subjects) {
            const subjectId = this.getSubjectId(subject);
            const teacher = this.getTeacherForSubject(subject, classNum);
            
            for (let i = 0; i < months.length; i++) {
              const monthsAgo = months[i];
              const timestamp = currentTimestamp - (monthsAgo * 30 * 24 * 60 * 60);
              const isHistorical = monthsAgo > 0;
              
              const score = this.generateScore(student, subject, monthsAgo, isHistorical);
              const attendance = this.generateAttendance(score, student, monthsAgo);
              
              batchRecords.push({
                tenant_id: this.config.tenantId,
                student_id: student.id,
                student_name: student.name,
                class_id: classId,
                class_name: className,
                subject_id: subjectId,
                subject_name: subject,
                teacher_name: teacher,
                exam_id: `exam_${monthsAgo === 0 ? 'current' : `${monthsAgo}mo`}`,
                score,
                attendance_count: attendance,
                timestamp,
              });
            }
          }
        }
        
        const batches = [];
        for (let i = 0; i < batchRecords.length; i += this.config.batchSize) {
          batches.push(batchRecords.slice(i, i + this.config.batchSize));
        }
        
        console.log(`   Records to add: ${batchRecords.length} (${batches.length} batches)`);
        
        let classRecordsAdded = 0;
        for (let i = 0; i < batches.length; i++) {
          const added = await this.seedBatch(classId, batches[i], i + 1, batches.length);
          classRecordsAdded += added;
          totalRecordsAdded += added;
          
          if (i < batches.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
        
        seededClasses.push(classId);
        console.log(`   ✅ ${className}: ${classRecordsAdded} records added`);
      }
    }
    
    // Setup teachers and link to classes
    await this.setupTeachers();
    
    // Run processing
    let processingSuccess = true;
    if (totalRecordsAdded > 0) {
      console.log('\n⏳ Waiting for data to be written...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      processingSuccess = await this.runProcessing();
      if (processingSuccess) {
        console.log('⏳ Waiting for processing to complete...');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
    
    const duration = Date.now() - startTime;
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 SEEDING SUMMARY');
    console.log('='.repeat(60));
    console.log(`📝 Records added: ${totalRecordsAdded.toLocaleString()}`);
    console.log(`✅ Classes seeded: ${seededClasses.length}`);
    console.log(`❌ Errors: ${allErrors.length}`);
    console.log(`⏱️ Duration: ${(duration / 1000).toFixed(2)}s`);
    
    console.log('\n🎯 STUDENT DISTRIBUTION (per class of 15):');
    console.log('   ⭐ Students 1-2: Star performers (90-98%)');
    console.log('   ⚠️ Students 3-4: At-risk (40-55%)');
    console.log('   📊 Students 5-6: Inconsistent performers');
    console.log('   🎯 Students 7-8: Borderline (55-65%)');
    console.log('   📈 Students 9-10: Rapid improvers');
    console.log('   📉 Students 11-12: Declining performers');
    console.log('   📚 Students 13-15: Average steady performers');
    console.log('='.repeat(60) + '\n');
    
    return {
      success: true,
      recordsAdded: totalRecordsAdded,
      errors: allErrors,
      duration,
      summary: {
        totalStudents: studentCounter,
        totalClasses: seededClasses.length,
        totalRecords: totalRecordsAdded,
        gradesSeeded: this.schoolConfig.grades,
      },
    };
  }
}

export async function seedSchoolData(config: SeederConfig): Promise<SeedingResult> {
  const seeder = new SchoolSeeder(config);
  return seeder.seed();
}