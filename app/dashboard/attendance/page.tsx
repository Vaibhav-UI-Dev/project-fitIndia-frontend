'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ClipboardCheck, Calendar, Users, Save, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import {
  getBatches,
  getCategories,
  getStudents,
  getAttendanceRecords,
  bulkMarkAttendance,
} from '@/lib/data-service';
import { useAuth } from '@/lib/auth-context';
import type { Batch, Category, Student, AttendanceRecord } from '@/lib/types';

interface StudentAttendance {
  studentId: string;
  status: 'present' | 'absent';
}

export default function AttendancePage() {
  const { user } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [attendanceData, setAttendanceData] = useState<StudentAttendance[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedBatchId && selectedDate) {
      loadAttendance();
    }
  }, [selectedBatchId, selectedDate]);

  const fetchData = async () => {
    try {
      const [batchesData, categoriesData, studentsData] = await Promise.all([
        getBatches(),
        getCategories(),
        getStudents(),
      ]);
      setBatches(batchesData.filter(b => b.status === 'active'));
      setCategories(categoriesData);
      setStudents(studentsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAttendance = async () => {
    try {
      const records = await getAttendanceRecords(selectedBatchId, selectedDate);
      setAttendanceRecords(records);
      
      // Initialize attendance data for all batch students
      const batchStudents = students.filter(s => s.batchId === selectedBatchId);
      const initialData = batchStudents.map(student => {
        const existingRecord = records.find(r => r.studentId === student.id);
        return {
          studentId: student.id,
          status: existingRecord?.status || 'absent' as const,
        };
      });
      setAttendanceData(initialData);
    } catch (error) {
      console.error('Failed to load attendance:', error);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Unknown';
  };

  const getBatchStudents = () => {
    return students.filter(s => s.batchId === selectedBatchId);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getSelectedBatch = () => {
    return batches.find(b => b.id === selectedBatchId);
  };

  const handleToggleAttendance = (studentId: string) => {
    setAttendanceData(prev =>
      prev.map(item =>
        item.studentId === studentId
          ? { ...item, status: item.status === 'present' ? 'absent' : 'present' }
          : item
      )
    );
  };

  const handleMarkAllPresent = () => {
    setAttendanceData(prev =>
      prev.map(item => ({ ...item, status: 'present' as const }))
    );
  };

  const handleMarkAllAbsent = () => {
    setAttendanceData(prev =>
      prev.map(item => ({ ...item, status: 'absent' as const }))
    );
  };

  const handleSaveAttendance = async () => {
    if (!selectedBatchId || !selectedDate) {
      toast.error('Please select a batch and date');
      return;
    }

    if (attendanceData.length === 0) {
      toast.error('No students to mark attendance');
      return;
    }

    setIsSubmitting(true);
    try {
      await bulkMarkAttendance(
        selectedBatchId,
        selectedDate,
        attendanceData,
        user?.id || 'unknown'
      );
      toast.success('Attendance saved successfully');
    } catch (error) {
      console.error('Failed to save attendance:', error);
      toast.error('Failed to save attendance');
    } finally {
      setIsSubmitting(false);
    }
  };

  const presentCount = attendanceData.filter(a => a.status === 'present').length;
  const absentCount = attendanceData.filter(a => a.status === 'absent').length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32 lg:col-span-2" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Attendance</h1>
        <p className="text-muted-foreground">Mark and track student attendance</p>
      </div>

      {/* Selection Controls */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Select Batch</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a batch" />
              </SelectTrigger>
              <SelectContent>
                {batches.map((batch) => (
                  <SelectItem key={batch.id} value={batch.id}>
                    <div className="flex items-center gap-2">
                      <span>{batch.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {getCategoryName(batch.categoryId)}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Select Date</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </CardContent>
        </Card>

        {selectedBatchId && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllPresent}
                  className="flex-1"
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  All Present
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllAbsent}
                  className="flex-1"
                >
                  <XCircle className="mr-1.5 h-4 w-4" />
                  All Absent
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Attendance Marking */}
      {selectedBatchId ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5" />
                    {getSelectedBatch()?.name} - {new Date(selectedDate).toLocaleDateString()}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {getBatchStudents().length} students enrolled
                  </CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-primary" />
                      <span>Present: {presentCount}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-destructive" />
                      <span>Absent: {absentCount}</span>
                    </div>
                  </div>
                  <Button onClick={handleSaveAttendance} disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Spinner className="mr-2 h-4 w-4" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Attendance
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {getBatchStudents().length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>No students enrolled in this batch</p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {getBatchStudents().map((student, index) => {
                    const attendance = attendanceData.find(
                      a => a.studentId === student.id
                    );
                    const isPresent = attendance?.status === 'present';

                    return (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2, delay: index * 0.03 }}
                      >
                        <div
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            isPresent
                              ? 'border-primary bg-primary/5'
                              : 'border-border bg-secondary/30 hover:border-muted-foreground/30'
                          }`}
                          onClick={() => handleToggleAttendance(student.id)}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={isPresent}
                              onCheckedChange={() => handleToggleAttendance(student.id)}
                              className="pointer-events-none"
                            />
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={student.avatarUrl} alt={student.name} />
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {getInitials(student.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{student.name}</p>
                              <p className="text-sm text-muted-foreground truncate">
                                {student.phone}
                              </p>
                            </div>
                            <Badge
                              variant={isPresent ? 'default' : 'secondary'}
                              className="shrink-0"
                            >
                              {isPresent ? 'Present' : 'Absent'}
                            </Badge>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <Calendar className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              Select a Batch to Mark Attendance
            </h3>
            <p className="max-w-md mx-auto">
              Choose a batch from the dropdown above to start marking attendance for today or any past date.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Attendance Summary Stats */}
      {selectedBatchId && attendanceData.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">{presentCount}</p>
                  <p className="text-sm text-muted-foreground mt-1">Present Today</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-destructive">{absentCount}</p>
                  <p className="text-sm text-muted-foreground mt-1">Absent Today</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-foreground">
                    {attendanceData.length > 0
                      ? Math.round((presentCount / attendanceData.length) * 100)
                      : 0}
                    %
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">Attendance Rate</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}
