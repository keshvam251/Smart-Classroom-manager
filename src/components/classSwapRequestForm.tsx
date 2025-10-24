// components/ClassSwapRequestForm.tsx
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createClassSwapRequest } from '@/lib/firestore/classSwap'
import { User as UserType } from '@/types/user'
import { toast } from 'sonner'
import { Department } from '@/types/department'

interface ClassSwapRequestFormProps {
  currentClass: any
  faculty: UserType | null
  department: Department | undefined
  onSuccess: () => void
}

export function ClassSwapRequestForm({ currentClass, faculty, department, onSuccess }: ClassSwapRequestFormProps) {
  const [formData, setFormData] = useState({
    preferredDay: '',
    preferredTime: '',
    reason: '',
    preferredFaculty: ''
  })
  const [loading, setLoading] = useState(false)

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const timeSlots = ['9:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00', '16:00-17:00']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!faculty || !department) {
      toast.error('Faculty or department information missing')
      return
    }

    setLoading(true)
    try {
      await createClassSwapRequest({
        facultyId: faculty.uid,
        facultyName: faculty.displayName || faculty.email || 'Unknown Faculty',
        department: department.dept_name,
        originalClass: {
          day: days.indexOf(currentClass.day),
          timeSlot: currentClass.time,
          subject: currentClass.subject,
          subjectCode: currentClass.subjectCode,
          classroom: currentClass.room,
          semester: currentClass.semester,
          course: currentClass.course
        },
        requestedSwap: {
          day: days.indexOf(formData.preferredDay),
          timeSlot: formData.preferredTime,
          reason: formData.reason,
          preferredFaculty: formData.preferredFaculty || undefined
        },
        status: 'pending',
        // createdAt: new Date(),
        // updatedAt: new Date()
      })

      onSuccess()
      setFormData({ preferredDay: '', preferredTime: '', reason: '', preferredFaculty: '' })
    } catch (error) {
      toast.error('Failed to submit swap request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Current Class</Label>
        <div className="p-3 bg-gray-50 rounded-lg text-sm">
          <p><strong>{currentClass.subject}</strong> ({currentClass.subjectCode})</p>
          <p>{currentClass.day} {currentClass.time}</p>
          <p>{currentClass.room} • {currentClass.course} Sem {currentClass.semester}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="preferred-day">Preferred Day</Label>
          <Select value={formData.preferredDay} onValueChange={(value) => setFormData({...formData, preferredDay: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Select day" />
            </SelectTrigger>
            <SelectContent>
              {days.map(day => (
                <SelectItem key={day} value={day}>{day}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="preferred-time">Preferred Time</Label>
          <Select value={formData.preferredTime} onValueChange={(value) => setFormData({...formData, preferredTime: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Select time" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map(slot => (
                <SelectItem key={slot} value={slot}>{slot}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="reason">Reason for Swap</Label>
        <Textarea
          id="reason"
          value={formData.reason}
          onChange={(e) => setFormData({...formData, reason: e.target.value})}
          placeholder="Explain why you need to swap this class..."
          required
        />
      </div>

      <div>
        <Label htmlFor="preferred-faculty">Preferred Faculty (Optional)</Label>
        <Input
          id="preferred-faculty"
          value={formData.preferredFaculty}
          onChange={(e) => setFormData({...formData, preferredFaculty: e.target.value})}
          placeholder="Name of faculty you'd prefer to swap with"
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Swap Request'}
      </Button>
    </form>
  )
}