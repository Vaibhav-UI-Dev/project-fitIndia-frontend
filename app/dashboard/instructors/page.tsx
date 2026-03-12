'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { Plus, Pencil, Trash2, Search, UserCog, Eye, Mail, Phone, MapPin, Award, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import {
  getInstructors,
  getCategories,
  createInstructor,
  updateInstructor,
  deleteInstructor,
  getBatches,
} from '@/lib/data-service';
import type { Instructor, Category, InstructorInput, Batch } from '@/lib/types';

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<InstructorInput>({
    name: '',
    email: '',
    phone: '',
    address: '',
    age: 25,
    experience: 1,
    certifications: [],
    categories: [],
    joiningDate: new Date().toISOString().split('T')[0],
  });
  const [certificationsInput, setCertificationsInput] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [instructorsData, categoriesData, batchesData] = await Promise.all([
        getInstructors(),
        getCategories(),
        getBatches(),
      ]);
      setInstructors(instructorsData);
      setCategories(categoriesData.filter(c => c.status === 'active'));
      setBatches(batchesData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredInstructors = instructors.filter((instructor) => {
    const matchesSearch =
      instructor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      instructor.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      instructor.phone.includes(searchQuery);
    const matchesCategory =
      categoryFilter === 'all' || instructor.categories.includes(categoryFilter);
    return matchesSearch && matchesCategory;
  });

  const getCategoryNames = (categoryIds: string[]) => {
    return categoryIds
      .map((id) => categories.find((c) => c.id === id)?.name || 'Unknown')
      .join(', ');
  };

  const getInstructorBatches = (instructorId: string) => {
    return batches.filter((b) => b.instructorId === instructorId);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleOpenDialog = (instructor?: Instructor) => {
    if (instructor) {
      setSelectedInstructor(instructor);
      setFormData({
        name: instructor.name,
        email: instructor.email,
        phone: instructor.phone,
        address: instructor.address,
        age: instructor.age,
        experience: instructor.experience,
        certifications: instructor.certifications,
        categories: instructor.categories,
        joiningDate: instructor.joiningDate,
      });
      setCertificationsInput(instructor.certifications.join(', '));
    } else {
      setSelectedInstructor(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        age: 25,
        experience: 1,
        certifications: [],
        categories: [],
        joiningDate: new Date().toISOString().split('T')[0],
      });
      setCertificationsInput('');
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.categories.length === 0) {
      toast.error('Please select at least one category');
      return;
    }

    const certifications = certificationsInput
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      const submitData = { ...formData, certifications };
      if (selectedInstructor) {
        await updateInstructor(selectedInstructor.id, submitData);
        toast.success('Instructor updated successfully');
      } else {
        await createInstructor(submitData);
        toast.success('Instructor added successfully');
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Failed to save instructor:', error);
      toast.error('Failed to save instructor');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedInstructor) return;

    setIsSubmitting(true);
    try {
      await deleteInstructor(selectedInstructor.id);
      toast.success('Instructor deleted successfully');
      setIsDeleteDialogOpen(false);
      setSelectedInstructor(null);
      fetchData();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error('Failed to delete instructor');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDeleteDialog = (instructor: Instructor) => {
    setSelectedInstructor(instructor);
    setIsDeleteDialogOpen(true);
  };

  const openDetailSheet = (instructor: Instructor) => {
    setSelectedInstructor(instructor);
    setIsDetailSheetOpen(true);
  };

  const handleCategoryToggle = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((c) => c !== categoryId)
        : [...prev.categories, categoryId],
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
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Instructors</h1>
          <p className="text-muted-foreground">Manage your fitness instructors</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Instructor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {selectedInstructor ? 'Edit Instructor' : 'Add New Instructor'}
                </DialogTitle>
                <DialogDescription>
                  {selectedInstructor
                    ? 'Update instructor details below.'
                    : 'Fill in the details to add a new instructor.'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      placeholder="Full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      min="18"
                      max="70"
                      value={formData.age}
                      onChange={(e) =>
                        setFormData({ ...formData, age: parseInt(e.target.value) || 25 })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    placeholder="Full address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="experience">Experience (years)</Label>
                    <Input
                      id="experience"
                      type="number"
                      min="0"
                      max="50"
                      value={formData.experience}
                      onChange={(e) =>
                        setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="joiningDate">Joining Date</Label>
                    <Input
                      id="joiningDate"
                      type="date"
                      value={formData.joiningDate}
                      onChange={(e) =>
                        setFormData({ ...formData, joiningDate: e.target.value })
                      }
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="certifications">Certifications</Label>
                  <Input
                    id="certifications"
                    placeholder="Comma separated (e.g., RYT-500, ACE)"
                    value={certificationsInput}
                    onChange={(e) => setCertificationsInput(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categories *</Label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <Badge
                        key={category.id}
                        variant={
                          formData.categories.includes(category.id)
                            ? 'default'
                            : 'outline'
                        }
                        className="cursor-pointer"
                        onClick={() => handleCategoryToggle(category.id)}
                      >
                        {category.name}
                      </Badge>
                    ))}
                  </div>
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
                  {selectedInstructor ? 'Update' : 'Add'}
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
                placeholder="Search instructors..."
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

      {/* Instructors Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredInstructors.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-8 text-center text-muted-foreground">
              {searchQuery || categoryFilter !== 'all'
                ? 'No instructors found matching your criteria.'
                : 'No instructors yet. Add your first instructor to get started.'}
            </CardContent>
          </Card>
        ) : (
          filteredInstructors.map((instructor, index) => (
            <motion.div
              key={instructor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-14 w-14">
                      <AvatarImage src={instructor.avatarUrl} alt={instructor.name} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {getInitials(instructor.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {instructor.name}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate">
                        {instructor.email}
                      </p>
                      <p className="text-sm text-muted-foreground">{instructor.phone}</p>
                    </div>
                    <Badge variant={instructor.status === 'active' ? 'default' : 'secondary'}>
                      {instructor.status}
                    </Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {instructor.categories.map((catId) => {
                      const category = categories.find((c) => c.id === catId);
                      return category ? (
                        <Badge key={catId} variant="outline" className="text-xs">
                          {category.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                    <span>{instructor.experience} years exp.</span>
                    <span>{getInstructorBatches(instructor.id).length} batches</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => openDetailSheet(instructor)}
                    >
                      <Eye className="mr-1.5 h-4 w-4" />
                      View
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDialog(instructor)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDeleteDialog(instructor)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Instructor Detail Sheet */}
      <Sheet open={isDetailSheetOpen} onOpenChange={setIsDetailSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedInstructor && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage
                      src={selectedInstructor.avatarUrl}
                      alt={selectedInstructor.name}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary text-lg">
                      {getInitials(selectedInstructor.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <SheetTitle>{selectedInstructor.name}</SheetTitle>
                    <SheetDescription>
                      <Badge
                        variant={
                          selectedInstructor.status === 'active' ? 'default' : 'secondary'
                        }
                      >
                        {selectedInstructor.status}
                      </Badge>
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                {/* Contact Info */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Contact Information</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstructor.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstructor.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{selectedInstructor.address}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>Joined {new Date(selectedInstructor.joiningDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Categories */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Categories Taught</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedInstructor.categories.map((catId) => {
                      const category = categories.find((c) => c.id === catId);
                      return category ? (
                        <Badge key={catId} variant="outline">
                          {category.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>

                {/* Certifications */}
                {selectedInstructor.certifications.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      Certifications
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedInstructor.certifications.map((cert, i) => (
                        <Badge key={i} variant="secondary">
                          {cert}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Assigned Batches */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-foreground">Assigned Batches</h4>
                  {getInstructorBatches(selectedInstructor.id).length === 0 ? (
                    <p className="text-sm text-muted-foreground">No batches assigned</p>
                  ) : (
                    <div className="space-y-2">
                      {getInstructorBatches(selectedInstructor.id).map((batch) => {
                        const category = categories.find((c) => c.id === batch.categoryId);
                        return (
                          <div
                            key={batch.id}
                            className="p-3 rounded-lg border border-border bg-secondary/30"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{batch.name}</span>
                              <Badge variant="outline">{category?.name}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {batch.daysOfWeek.join(', ')} | {batch.startTime} - {batch.endTime}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {batch.currentStrength}/{batch.capacity} students
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 p-4 rounded-lg bg-secondary/30">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{selectedInstructor.age}</p>
                    <p className="text-xs text-muted-foreground">Age</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{selectedInstructor.experience}</p>
                    <p className="text-xs text-muted-foreground">Years Exp.</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">
                      {getInstructorBatches(selectedInstructor.id).reduce(
                        (acc, b) => acc + b.currentStrength,
                        0
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">Students</p>
                  </div>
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
            <AlertDialogTitle>Delete Instructor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{selectedInstructor?.name}&quot;? This action
              cannot be undone. Instructors assigned to active batches cannot be deleted.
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
