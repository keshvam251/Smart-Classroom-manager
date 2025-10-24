'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, Plus, Edit, Hammer, Check, MapPin, Phone, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog'
import { 
  addBuilding,
  subscribeToBuildings,
  Building,
  addLevel,
  getLevelsByBuilding,
  Level,
  addClassroom,
  updateClassroom,
  setClassroomStatus,
  subscribeToClassrooms,
  Classroom,
  ClassroomStatus,
  ClassroomType,
  subscribeToLevels,
  subscribeToLevelClassrooms
} from "@/lib/firestore/infrastructure"

const ClassroomManagementPage = () => {
  const [buildings, setBuildings] = useState<Building[]>([])
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null)
  const [levels, setLevels] = useState<Level[]>([])
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  // Dialog states
  const [isBuildingDialogOpen, setIsBuildingDialogOpen] = useState(false)
  const [isLevelDialogOpen, setIsLevelDialogOpen] = useState(false)
  const [isClassroomDialogOpen, setIsClassroomDialogOpen] = useState(false)
  
  // Form states
  const [newBuilding, setNewBuilding] = useState<Omit<Building, 'id' | 'lastUpdated' | 'totalLevels' | 'totalClassrooms' | 'totalCapacity'>>({
    name: '',
    address: '',
    city: '',
    contactNumber: '',
    hasBasement: false
  })
  
  const [newLevel, setNewLevel] = useState<Omit<Level, 'id' | 'lastUpdated' | 'totalClassrooms' | 'totalCapacity' | 'levelName' | 'isGroundFloor'>>({
    buildingId: '',
    levelNumber: 0
  })
  
  const [newClassroom, setNewClassroom] = useState<Omit<Classroom, 'id' | 'lastUpdated' | 'displayName'>>({
    buildingId: '',
    levelId: '',
    classroomNumber: '',
    capacity: 1,
    status: 'available',
    type: 'lecture',
    equipment: [],
    features: [],
    isWheelchairAccessible: false,
    hasProjector: false,
    hasWhiteboard: false,
    hasAirConditioning: false
  })
  
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeToBuildings((fetchedBuildings) => {
      setBuildings(fetchedBuildings)
      setIsLoading(false)
    }, (error) => {
      console.error('Error fetching buildings:', error)
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (selectedBuilding) {
      setIsLoading(true)
      
      // Subscribe to levels
      const unsubscribeLevels = subscribeToLevels(
        selectedBuilding.id, 
        (fetchedLevels) => {
          setLevels(fetchedLevels)
        },
        (error) => {
          console.error('Error fetching levels:', error)
          setIsLoading(false)
        }
      )

      // Subscribe to all classrooms in building
      const unsubscribeClassrooms = subscribeToClassrooms(
        selectedBuilding.id,
        (fetchedClassrooms) => {
          setClassrooms(fetchedClassrooms)
          setIsLoading(false)
        },
        (error) => {
          console.error('Error fetching classrooms:', error)
          setIsLoading(false)
        }
      )

      return () => {
        unsubscribeLevels()
        unsubscribeClassrooms()
      }
    }
  }, [selectedBuilding])

  const handleAddBuilding = async () => {
    try {
      setIsLoading(true)
      await addBuilding(newBuilding)
      setNewBuilding({
        name: '',
        address: '',
        city: '',
        contactNumber: '',
        hasBasement: false
      })
      setIsBuildingDialogOpen(false)
    } catch (error) {
      console.error('Error adding building:', error)
    } finally {
      setIsLoading(false)
    }
  }

 const handleAddLevel = async () => {
  if (!selectedBuilding) return
  
  try {
    setIsLoading(true)
    await addLevel({
      ...newLevel,
      buildingId: selectedBuilding.id,
      levelName: newLevel.levelNumber === 0 ? 'Ground Floor' : 
                newLevel.levelNumber < 0 ? `Basement ${Math.abs(newLevel.levelNumber)}` : 
                `Level ${newLevel.levelNumber}`,
      isGroundFloor: newLevel.levelNumber === 0
    })
    setNewLevel({
      buildingId: '',
      levelNumber: 0
    })
    setIsLevelDialogOpen(false)
  } catch (error) {
    console.error('Error adding level:', error)
  } finally {
    setIsLoading(false)
  }
}
  const handleAddClassroom = async () => {
    if (!selectedBuilding || !newClassroom.levelId) return
    
    try {
      setIsLoading(true)
      await addClassroom({
        ...newClassroom,
        buildingId: selectedBuilding.id
      })
      setNewClassroom({
        buildingId: '',
        levelId: '',
        classroomNumber: '',
        capacity: 1,
        status: 'available',
        type: 'lecture',
        equipment: [],
        features: [],
        isWheelchairAccessible: false,
        hasProjector: false,
        hasWhiteboard: false,
        hasAirConditioning: false
      })
      setIsClassroomDialogOpen(false)
    } catch (error) {
      console.error('Error adding classroom:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateClassroom = async () => {
    if (!editingClassroom) return

    try {
      setIsLoading(true)
      await updateClassroom(editingClassroom.id, {
        classroomNumber: editingClassroom.classroomNumber,
        capacity: editingClassroom.capacity,
        status: editingClassroom.status,
        type: editingClassroom.type,
        equipment: editingClassroom.equipment,
        features: editingClassroom.features,
        isWheelchairAccessible: editingClassroom.isWheelchairAccessible,
        hasProjector: editingClassroom.hasProjector,
        hasWhiteboard: editingClassroom.hasWhiteboard,
        hasAirConditioning: editingClassroom.hasAirConditioning
      })
      setEditingClassroom(null)
    } catch (error) {
      console.error('Error updating classroom:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleMaintenance = async (classroomId: string, currentStatus: ClassroomStatus) => {
    try {
      setIsLoading(true)
      const newStatus: ClassroomStatus = currentStatus === 'maintenance' ? 'available' : 'maintenance'
      await setClassroomStatus(classroomId, newStatus)
    } catch (error) {
      console.error('Error toggling maintenance:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const calculateAvailability = () => {
    const totalCapacity = classrooms.reduce((sum, classroom) => sum + classroom.capacity, 0)
    const maintenanceSeats = classrooms
      .filter(classroom => classroom.status === 'maintenance')
      .reduce((sum, classroom) => sum + classroom.capacity, 0)
    const reservedSeats = classrooms
      .filter(classroom => classroom.status === 'reserved')
      .reduce((sum, classroom) => sum + classroom.capacity, 0)
    const availableSeats = totalCapacity - maintenanceSeats - reservedSeats

    return {
      totalCapacity,
      maintenanceSeats,
      reservedSeats,
      availableSeats,
      maintenanceRate: totalCapacity > 0 ? (maintenanceSeats / totalCapacity) * 100 : 0
    }
  }

  const availabilityData = calculateAvailability()

  return (
    <div className="container mx-auto py-8">
      {/* Building Selection Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Building2 className="w-8 h-8" /> Classroom Management System
        </h1>
        <p className="text-muted-foreground">
          Manage buildings, levels, and classrooms
        </p>
      </motion.div>

      {/* Building Cards */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8"
      >
        {buildings.map(building => (
          <motion.div
            key={building.id}
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.2 }}
          >
            <Card 
              className={`cursor-pointer ${selectedBuilding?.id === building.id ? 'border-primary' : ''}`}
              onClick={() => setSelectedBuilding(building)}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  {building.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{building.address}, {building.city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{building.contactNumber}</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">Levels</div>
                    <div className="text-lg font-semibold">{building.totalLevels}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">Classrooms</div>
                    <div className="text-lg font-semibold">{building.totalClassrooms}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-muted-foreground">Capacity</div>
                    <div className="text-lg font-semibold">{building.totalCapacity}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
        
        {/* Add Building Card */}
        <Dialog open={isBuildingDialogOpen} onOpenChange={setIsBuildingDialogOpen}>
          <DialogTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.03 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="cursor-pointer border-dashed">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Plus className="w-5 h-5" />
                    Add New Building
                  </CardTitle>
                </CardHeader>
              </Card>
            </motion.div>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Building</DialogTitle>
              <DialogDescription>
                Enter details for the new building
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newBuilding.name}
                  onChange={e => setNewBuilding({ ...newBuilding, name: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-right">
                  Address
                </Label>
                <Input
                  id="address"
                  value={newBuilding.address}
                  onChange={e => setNewBuilding({ ...newBuilding, address: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="city" className="text-right">
                  City
                </Label>
                <Input
                  id="city"
                  value={newBuilding.city}
                  onChange={e => setNewBuilding({ ...newBuilding, city: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contact" className="text-right">
                  Contact
                </Label>
                <Input
                  id="contact"
                  value={newBuilding.contactNumber}
                  onChange={e => setNewBuilding({ ...newBuilding, contactNumber: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="hasBasement" className="text-right">
                  Has Basement
                </Label>
                <input
                  id="hasBasement"
                  type="checkbox"
                  checked={newBuilding.hasBasement}
                  onChange={e => setNewBuilding({ ...newBuilding, hasBasement: e.target.checked })}
                  className="col-span-3 h-4 w-4"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddBuilding} disabled={isLoading}>
                {isLoading ? 'Adding...' : 'Add Building'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Selected Building Details */}
      {selectedBuilding && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Building2 className="w-6 h-6" />
              {selectedBuilding.name} - {selectedBuilding.city}
            </h2>
            <div className="flex lg:flex-row flex-col gap-2">
              <Dialog open={isLevelDialogOpen} onOpenChange={setIsLevelDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Plus className="w-4 h-4 mr-2" /> Add Level
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Level</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="levelNumber" className="text-right">
                        Level Number
                      </Label>
                      <Input
                        id="levelNumber"
                        type="number"
                        value={newLevel.levelNumber}
                        onChange={e =>
                          setNewLevel({ ...newLevel, levelNumber: parseInt(e.target.value) || 0 })
                        }
                        className="col-span-3"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddLevel} disabled={isLoading}>
                      {isLoading ? 'Adding...' : 'Add Level'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Dialog open={isClassroomDialogOpen} onOpenChange={setIsClassroomDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" /> Add Classroom
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Classroom</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="classroom-level" className="text-right">
                        Level
                      </Label>
                      <Select
                        value={newClassroom.levelId}
                        onValueChange={value => setNewClassroom({ ...newClassroom, levelId: value })}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          {levels.map(level => (
                            <SelectItem key={level.id} value={level.id}>
                              {level.levelName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="classroomNumber" className="text-right">
                        Classroom Number
                      </Label>
                      <Input
                        id="classroomNumber"
                        value={newClassroom.classroomNumber}
                        onChange={e => setNewClassroom({ ...newClassroom, classroomNumber: e.target.value })}
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="capacity" className="text-right">
                        Total Capacity
                      </Label>
                      <Input
                        id="capacity"
                        type="number"
                        min="1"
                        value={newClassroom.capacity}
                        onChange={e =>
                          setNewClassroom({ ...newClassroom, capacity: parseInt(e.target.value) || 1 })
                        }
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="status" className="text-right">
                        Status
                      </Label>
                      <Select
                        value={newClassroom.status}
                        onValueChange={(value: ClassroomStatus) =>
                          setNewClassroom({ ...newClassroom, status: value })
                        }
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="reserved">Reserved</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="type" className="text-right">
                        Classroom Type
                      </Label>
                      <Select
                        value={newClassroom.type}
                        onValueChange={(value: ClassroomType) =>
                          setNewClassroom({ ...newClassroom, type: value })
                        }
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lecture">Lecture Hall</SelectItem>
                          <SelectItem value="lab">Laboratory</SelectItem>
                          <SelectItem value="seminar">Seminar Room</SelectItem>
                          <SelectItem value="computer">Computer Lab</SelectItem>
                          <SelectItem value="special">Special Purpose</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="wheelchair" className="text-right">
                        Wheelchair Accessible
                      </Label>
                      <input
                        id="wheelchair"
                        type="checkbox"
                        checked={newClassroom.isWheelchairAccessible}
                        onChange={e => setNewClassroom({ ...newClassroom, isWheelchairAccessible: e.target.checked })}
                        className="col-span-3 h-4 w-4"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="projector" className="text-right">
                        Has Projector
                      </Label>
                      <input
                        id="projector"
                        type="checkbox"
                        checked={newClassroom.hasProjector}
                        onChange={e => setNewClassroom({ ...newClassroom, hasProjector: e.target.checked })}
                        className="col-span-3 h-4 w-4"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="whiteboard" className="text-right">
                        Has Whiteboard
                      </Label>
                      <input
                        id="whiteboard"
                        type="checkbox"
                        checked={newClassroom.hasWhiteboard}
                        onChange={e => setNewClassroom({ ...newClassroom, hasWhiteboard: e.target.checked })}
                        className="col-span-3 h-4 w-4"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="ac" className="text-right">
                        Has Air Conditioning
                      </Label>
                      <input
                        id="ac"
                        type="checkbox"
                        checked={newClassroom.hasAirConditioning}
                        onChange={e => setNewClassroom({ ...newClassroom, hasAirConditioning: e.target.checked })}
                        className="col-span-3 h-4 w-4"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="equipment" className="text-right">
                        Equipment
                      </Label>
                      <Input
                        id="equipment"
                        value={newClassroom.equipment?.join(', ') || ''}
                        onChange={e => setNewClassroom({ ...newClassroom, equipment: e.target.value.split(',').map(item => item.trim()) })}
                        className="col-span-3"
                        placeholder="Separate with commas"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="features" className="text-right">
                        Features
                      </Label>
                      <Input
                        id="features"
                        value={newClassroom.features?.join(', ') || ''}
                        onChange={e => setNewClassroom({ ...newClassroom, features: e.target.value.split(',').map(item => item.trim()) })}
                        className="col-span-3"
                        placeholder="Separate with commas"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddClassroom} disabled={isLoading}>
                      {isLoading ? 'Adding...' : 'Add Classroom'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Availability Summary */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{availabilityData.totalCapacity}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Available</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-emerald-600">
                  {availabilityData.availableSeats}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Reserved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-600">
                  {availabilityData.reservedSeats}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-rose-600">
                  {availabilityData.maintenanceSeats}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Maintenance Progress */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-8"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Maintenance Status</span>
                  <span className="text-lg font-semibold">
                    {availabilityData.maintenanceRate.toFixed(1)}%
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Progress
                  value={availabilityData.maintenanceRate}
                  className="h-4"
                />
              </CardContent>
            </Card>
          </motion.div>

          {/* Levels and Classrooms */}
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
              />
            </div>
          ) : (
            <AnimatePresence>
              {levels.map(level => {
                const levelClassrooms = classrooms.filter(classroom => classroom.levelId === level.id)
                return (
                  <motion.div
                    key={level.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-8"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Home className="w-5 h-5 text-muted-foreground" />
                      <h2 className="text-xl font-semibold">{level.levelName}</h2>
                      <Badge variant="outline" className="ml-2">
                        {levelClassrooms.length} classrooms
                      </Badge>
                      <Badge variant="outline">
                        {levelClassrooms.reduce((sum, classroom) => sum + classroom.capacity, 0)} seats
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {levelClassrooms.map(classroom => (
                        <motion.div
                          key={classroom.id}
                          whileHover={{ y: -5 }}
                          transition={{ duration: 0.2 }}
                          layout
                        >
                          <Card
                            className={`h-full ${
                              classroom.status === 'maintenance' ? 'border-rose-500' :
                              classroom.status === 'reserved' ? 'border-amber-500' : ''
                            }`}
                          >
                            <CardHeader className="pb-2">
                              <div className="flex justify-between items-start">
                                <CardTitle className="flex items-center gap-2">
                                  <span>{classroom.displayName}</span>
                                  {/* <Badge variant={
                                    // classroom.status === 'maintenance' ? 'destructive' :
                                    classroom.status === 'reserved' ? 'warning' : 'default'
                                  }>
                                    {classroom.status.charAt(0).toUpperCase() + classroom.status.slice(1)}
                                  </Badge> */}
                                </CardTitle>
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => {
                                      setEditingClassroom(classroom)
                                    }}
                                  >
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleToggleMaintenance(classroom.id, classroom.status)}
                                  >
                                    {classroom.status === 'maintenance' ? (
                                      <Check className="w-4 h-4 text-emerald-600" />
                                    ) : (
                                      <Hammer className="w-4 h-4 text-rose-600" />
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Type</span>
                                  <span className="font-medium">{classroom.type}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-muted-foreground">Capacity</span>
                                  <span className="font-medium">{classroom.capacity}</span>
                                </div>
                                {classroom.equipment && classroom.equipment.length > 0 && (
                                  <div>
                                    <p className="text-sm text-muted-foreground">Equipment</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {classroom.equipment.map(item => (
                                        <Badge key={item} variant="secondary" className="text-xs">
                                          {item}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {classroom.features && classroom.features.length > 0 && (
                                  <div>
                                    <p className="text-sm text-muted-foreground">Features</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {classroom.features.map(feature => (
                                        <Badge key={feature} variant="outline" className="text-xs">
                                          {feature}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <div className="grid grid-cols-2 gap-2 pt-2">
                                  {classroom.isWheelchairAccessible && (
                                    <Badge variant="outline" className="text-xs">
                                      ♿ Accessible
                                    </Badge>
                                  )}
                                  {classroom.hasProjector && (
                                    <Badge variant="outline" className="text-xs">
                                      📽️ Projector
                                    </Badge>
                                  )}
                                  {classroom.hasWhiteboard && (
                                    <Badge variant="outline" className="text-xs">
                                      🖊️ Whiteboard
                                    </Badge>
                                  )}
                                  {classroom.hasAirConditioning && (
                                    <Badge variant="outline" className="text-xs">
                                      ❄️ AC
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                            <CardFooter className="text-xs text-muted-foreground">
                              Updated: {new Date(classroom.lastUpdated).toLocaleString()}
                            </CardFooter>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          )}
        </motion.div>
      )}

      {/* Edit Classroom Dialog */}
      <Dialog
        open={!!editingClassroom}
        onOpenChange={open => {
          if (!open) setEditingClassroom(null)
        }}
      >
        {editingClassroom && (
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit {editingClassroom.displayName}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-classroomNumber" className="text-right">
                  Classroom Number
                </Label>
                <Input
                  id="edit-classroomNumber"
                  value={editingClassroom.classroomNumber}
                  onChange={e =>
                    setEditingClassroom({ ...editingClassroom, classroomNumber: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-capacity" className="text-right">
                  Total Capacity
                </Label>
                <Input
                  id="edit-capacity"
                  type="number"
                  min="1"
                  value={editingClassroom.capacity}
                  onChange={e =>
                    setEditingClassroom({
                      ...editingClassroom,
                      capacity: parseInt(e.target.value) || 1
                    })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-status" className="text-right">
                  Status
                </Label>
                <Select
                  value={editingClassroom.status}
                  onValueChange={(value: ClassroomStatus) =>
                    setEditingClassroom({
                      ...editingClassroom,
                      status: value
                    })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="reserved">Reserved</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-type" className="text-right">
                  Classroom Type
                </Label>
                <Select
                  value={editingClassroom.type}
                  onValueChange={(value: ClassroomType) =>
                    setEditingClassroom({
                      ...editingClassroom,
                      type: value
                    })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lecture">Lecture Hall</SelectItem>
                    <SelectItem value="lab">Laboratory</SelectItem>
                    <SelectItem value="seminar">Seminar Room</SelectItem>
                    <SelectItem value="computer">Computer Lab</SelectItem>
                    <SelectItem value="special">Special Purpose</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-wheelchair" className="text-right">
                  Wheelchair Accessible
                </Label>
                <input
                  id="edit-wheelchair"
                  type="checkbox"
                  checked={editingClassroom.isWheelchairAccessible}
                  onChange={e => setEditingClassroom({
                    ...editingClassroom,
                    isWheelchairAccessible: e.target.checked
                  })}
                  className="col-span-3 h-4 w-4"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-projector" className="text-right">
                  Has Projector
                </Label>
                <input
                  id="edit-projector"
                  type="checkbox"
                  checked={editingClassroom.hasProjector}
                  onChange={e => setEditingClassroom({
                    ...editingClassroom,
                    hasProjector: e.target.checked
                  })}
                  className="col-span-3 h-4 w-4"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-whiteboard" className="text-right">
                  Has Whiteboard
                </Label>
                <input
                  id="edit-whiteboard"
                  type="checkbox"
                  checked={editingClassroom.hasWhiteboard}
                  onChange={e => setEditingClassroom({
                    ...editingClassroom,
                    hasWhiteboard: e.target.checked
                  })}
                  className="col-span-3 h-4 w-4"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-ac" className="text-right">
                  Has Air Conditioning
                </Label>
                <input
                  id="edit-ac"
                  type="checkbox"
                  checked={editingClassroom.hasAirConditioning}
                  onChange={e => setEditingClassroom({
                    ...editingClassroom,
                    hasAirConditioning: e.target.checked
                  })}
                  className="col-span-3 h-4 w-4"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-equipment" className="text-right">
                  Equipment
                </Label>
                <Input
                  id="edit-equipment"
                  value={editingClassroom.equipment?.join(', ') || ''}
                  onChange={e => setEditingClassroom({
                    ...editingClassroom,
                    equipment: e.target.value.split(',').map(item => item.trim())
                  })}
                  className="col-span-3"
                  placeholder="Separate with commas"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-features" className="text-right">
                  Features
                </Label>
                <Input
                  id="edit-features"
                  value={editingClassroom.features?.join(', ') || ''}
                  onChange={e => setEditingClassroom({
                    ...editingClassroom,
                    features: e.target.value.split(',').map(item => item.trim())
                  })}
                  className="col-span-3"
                  placeholder="Separate with commas"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleUpdateClassroom} disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

export default ClassroomManagementPage