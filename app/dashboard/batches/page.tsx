'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Pencil, Trash2, Search, Calendar, Clock, Users, Eye, User } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import {
  getBatches,
  getCategories,
  getInstructors,
  getStudents,
  createBatch,
  updateBatch,
  deleteBatch,
} from '@/lib/data-service';
import type { Batch, Category, Instructor, Student, BatchInput } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<BatchInput>({
    name: '',
    categoryId: '',
    instructorId: '',
    daysOfWeek: [],
    startTime: '09:00',
    endTime: '10:00',
    capacity: 20,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [batchesData, categoriesData, instructorsData, studentsData] = await Promise.all([
        getBatches(),
        getCategories(),
        getInstructors(),
        getStudents(),
      ]);
      setBatches(batchesData);
      setCategories(categoriesData.filter(c => c.status === 'active'));
      setInstructors(instructorsData.filter(i => i.status === 'active'));
      setStudents(studentsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBatches = batches.filter((batch) => {
    const matchesSearch = batch.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || batch.categoryId === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || 'Unknown';
  };

  const getInstructorName = (instructorId: string) => {
    return instructors.find((i) => i.id === instructorId)?.name || 'Unknown';
  };

  const getInstructor = (instructorId: string) => {
    return instructors.find((i) => i.id === instructorId);
  };

  const getBatchStudents = (batchId: string) => {
    return students.filter((s) => s.batchId === batchId);
  };

  const getAvailableInstructors = (categoryId: string) => {
    return instructors.filter((i) => i.categories.includes(categoryId));
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  const handleOpenDialog = (batch?: Batch) => {
    if (batch) {
      setSelectedBatch(batch);
      setFormData({
        name: batch.name,
        categoryId: batch.categoryId,
        instructorId: batch.instructorId,
        daysOfWeek: batch.daysOfWeek,
        startTime: batch.startTime,
        endTime: batch.endTime,
        capacity: batch.capacity,
      });
    } else {
      setSelectedBatch(null);
      setFormData({
        name: '',
        categoryId: '',
        instructorId: '',
        daysOfWeek: [],
        startTime: '09:00',
        endTime: '10:00',
        capacity: 20,
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Batch name is required');
      return;
    }

    if (!formData.categoryId || !formData.instructorId) {
      toast.error('Please select a category and instructor');
      return;
    }

    if (formData.daysOfWeek.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    setIsSubmitting(true);
    try {
      if (selectedBatch) {
        await updateBatch(selectedBatch.id, formData);
        toast.success('Batch updated successfully');
      } else {
        await createBatch(formData);
        toast.success('Batch created successfully');
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Failed to save batch:', error);
      toast.error('Failed to save batch');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedBatch) return;

    setIsSubmitting(true);
    try {
      await deleteBatch(selectedBatch.id);
      toast.success('Batch deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedBatch(null);
      fetchData();
    } catch (error) {
      console.error('Failed to delete batch:', error);
      toast.error('Failed to delete batch');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDeleteDialog = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsDeleteDialogOpen(true);
  };

  const openDetailSheet = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsDetailSheetOpen(true);
  };

  const handleCategoryChange = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryId,
      instructorId: '', // Reset instructor when category changes
    }));
  };

  const handleDayToggle = (day: string) => {
    setFormData((prev) => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(day)
        ? prev.daysOfWeek.filter((d) => d !== day)
        : [...prev.daysOfWeek, day],
    }));
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Batches</h1>
          <p className="text-muted-foreground">Manage class batches and schedules</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Create Batch
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {selectedBatch ? 'Edit Batch' : 'Create New Batch'}
                </DialogTitle>
                <DialogDescription>
                  {selectedBatch
                    ? 'Update batch details below.'
                    : 'Fill in the details to create a new batch.'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Batch Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Morning Yoga"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={handleCategoryChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instructor">Instructor *</Label>
                  <Select
                    value={formData.instructorId}
                    onValueChange={(value) => setFormData({ ...formData, instructorId: value })}
                    disabled={isSubmitting || !formData.categoryId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={formData.categoryId ? 'Select instructor' : 'Select category first'} />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableInstructors(formData.categoryId).map((instructor) => (
                        <SelectItem key={instructor.id} value={instructor.id}>
                          {instructor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Days of Week *</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {DAYS_OF_WEEK.map((day) => (
                      <div key={day} className="flex items-center space-x-2">
                        <Checkbox
                          id={day}
                          checked={formData.daysOfWeek.includes(day)}
                          onCheckedChange={() => handleDayToggle(day)}
                          disabled={isSubmitting}
                        />
                        <Label htmlFor={day} className="text-sm font-normal cursor-pointer">
                          {day}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    min="1"
                    max="100"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: parseInt(e.target.value) || 20 })
                    }
                    disabled={isSubmitting}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
                  {selectedBatch ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search batches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Batches Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredBatches.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-8 text-center text-muted-foreground">
              {searchQuery || categoryFilter !== 'all'
                ? 'No batches found matching your criteria.'
                : 'No batches yet. Create your first batch to get started.'}
            </CardContent>
          </Card>
        ) : (
          filteredBatches.map((batch, index) => {
            const instructor = getInstructor(batch.instructorId);
            const capacityPercentage = (batch.currentStrength / batch.capacity) * 100;

            return (
              <motion.div
                key={batch.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="hover:shadow-md transition-shadow h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{batch.name}</CardTitle>
                        <Badge variant="outline" className="mt-1">
                          {getCategoryName(batch.categoryId)}
                        </Badge>
                      </div>
                      <Badge variant={batch.status === 'active' ? 'default' : 'secondary'}>
                        {batch.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Instructor */}
                    {instructor && (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={instructor.avatarUrl} alt={instructor.name} />
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {getInitials(instructor.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-sm">
                          <p className="font-medium">{instructor.name}</p>
                          <p className="text-muted-foreground">Instructor</p>
                        </div>
                      </div>
                    )}

                    {/* Schedule */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{batch.daysOfWeek.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>
                          {formatTime(batch.startTime)} - {formatTime(batch.endTime)}
                        </span>
                      </div>
                    </div>

                    {/* Capacity */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Capacity</span>
                        </div>
                        <span className="font-medium">
                          {batch.currentStrength}/{batch.capacity}
                        </span>
                      </div>
                      <Progress value={capacityPercentage} className="h-2" />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openDetailSheet(batch)}
                      >
                        <Eye className="mr-1.5 h-4 w-4" />
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(batch)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDeleteDialog(batch)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Batch Detail Sheet */}
      <Sheet open={isDetailSheetOpen} onOpenChange={setIsDetailSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedBatch && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedBatch.name}</SheetTitle>
                <SheetDescription>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline">{getCategoryName(selectedBatch.categoryId)}</Badge>
                    <Badge variant={selectedBatch.status === 'active' ? 'default' : 'secondary'}>
                      {selectedBatch.status}
                    </Badge>
                  </div>
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* Instructor */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Instructor</h4>
                  {getInstructor(selectedBatch.instructorId) && (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
                      <Avatar className="h-12 w-12">
                        <AvatarImage
                          src={getInstructor(selectedBatch.instructorId)?.avatarUrl}
                          alt={getInstructorName(selectedBatch.instructorId)}
                        />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(getInstructorName(selectedBatch.instructorId))}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{getInstructorName(selectedBatch.instructorId)}</p>
                        <p className="text-sm text-muted-foreground">
                          {getInstructor(selectedBatch.instructorId)?.email}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Schedule */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Schedule</h4>
                  <div className="p-4 rounded-lg bg-secondary/30 space-y-2">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-primary" />
                      <span>{selectedBatch.daysOfWeek.join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <span>
                        {formatTime(selectedBatch.startTime)} - {formatTime(selectedBatch.endTime)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Capacity */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Capacity</h4>
                  <div className="p-4 rounded-lg bg-secondary/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Current enrollment</span>
                      <span className="font-medium">
                        {selectedBatch.currentStrength} of {selectedBatch.capacity} students
                      </span>
                    </div>
                    <Progress
                      value={(selectedBatch.currentStrength / selectedBatch.capacity) * 100}
                      className="h-3"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      {selectedBatch.capacity - selectedBatch.currentStrength} spots available
                    </p>
                  </div>
                </div>

                {/* Students */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">
                    Enrolled Students ({getBatchStudents(selectedBatch.id).length})
                  </h4>
                  {getBatchStudents(selectedBatch.id).length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      <User className="h-10 w-10 mx-auto mb-2 opacity-30" />
                      <p>No students enrolled</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {getBatchStudents(selectedBatch.id).map((student) => (
                        <div
                          key={student.id}
                          className="flex items-center gap-3 p-2 rounded-lg border border-border"
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={student.avatarUrl} alt={student.name} />
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {getInitials(student.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{student.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                          </div>
                          <Badge
                            variant={student.membershipStatus === 'active' ? 'default' : 'destructive'}
                            className="text-xs"
                          >
                            {student.membershipStatus}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Batch</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedBatch?.name}&quot;? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isSubmitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isSubmitting && <Spinner className="mr-2 h-4 w-4" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
