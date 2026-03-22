import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import axios from "axios"
import dayjs from "dayjs"

import {
  Button,
  Input,
  Textarea,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
} from "@/components/ui"
import type { HistoryRecord } from "@/types"

const API_BASE = "http://localhost:3001"

const schema = z.object({
  note: z.string().optional(),
  price: z.number().min(0).max(100000).optional().or(z.literal('')),
  samplingPoint: z.array(z.string()).optional(),
  samplingDateTime: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const SAMPLING_POINTS = ["Front End", "Back End", "Other"]

export function EditResult() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [initError, setInitError] = useState("")
  const [submitError, setSubmitError] = useState("")

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      samplingPoint: [],
    },
  })

  useEffect(() => {
    if (!id) return
    axios
      .get(`${API_BASE}/history/${id}`)
      .then((res) => {
        const record = res.data as HistoryRecord
        
        let initialDateTime = ""
        if (record.samplingDateTime) {
          // Trying to convert DD/MM/YYYY HH:mm:ss to YYYY-MM-DDTHH:mm if possible
          // In a real app we would use dayjs custom format plugin
          // but input type="datetime-local" needs standard format YYYY-MM-DDTHH:mm
          // We'll keep it as a text input for simpler sync if using raw strings without dayjs plugin.
          // Wait, using datetime-local is better.
          // Let's just pass the string back since backend accepts strings, and assume front-end handles parsing.
          initialDateTime = record.samplingDateTime
        }
        
        reset({
          note: record.note || "",
          price: record.price,
          samplingPoint: record.samplingPoint || [],
          // To work with type="datetime-local", we need YYYY-MM-DDThh:mm...
          // If stored as DD/MM/YYYY HH:mm:ss
          samplingDateTime: initialDateTime, 
        })
      })
      .catch((err) => setInitError(err.response?.data?.error || "Failed to load record"))
  }, [id, reset])

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    setSubmitError("")

    try {
      let formattedDate = ""
      if (data.samplingDateTime && data.samplingDateTime.includes("T")) {
         // if it's from the html input
         formattedDate = dayjs(data.samplingDateTime).format("DD/MM/YYYY HH:mm:ss")
      } else {
         formattedDate = data.samplingDateTime || ""
      }

      const payload = {
        note: data.note,
        price: (data.price === "" || data.price === undefined || (typeof data.price === 'number' && isNaN(data.price))) ? undefined : data.price,
        samplingPoint: data.samplingPoint,
        samplingDateTime: formattedDate || undefined,
      }

      await axios.put(`${API_BASE}/history/${id}`, payload)
      navigate(`/result/${id}`)
    } catch (err: any) {
      setSubmitError(err.response?.data?.error || "Failed to edit record")
    } finally {
      setLoading(false)
    }
  }

  if (initError) {
    return <div className="text-red-500 font-medium text-center mt-10">{initError}</div>
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Edit Information</h1>
        <Button variant="outline" onClick={() => navigate(`/result/${id}`)}>Cancel</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Update Fields</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {submitError && <div className="text-red-500 font-medium text-sm">{submitError}</div>}
            
            <div className="space-y-2">
              <Label>Note</Label>
              <Textarea {...register("note")} placeholder="Optional note" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  {...register("price", { valueAsNumber: true })}
                  placeholder="0 - 100000"
                />
                {errors.price && <p className="text-red-500 text-xs">{errors.price.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Date/Time of Sampling</Label>
                <Input
                  type="text"
                  placeholder="Format: DD/MM/YYYY HH:mm:ss"
                  {...register("samplingDateTime")}
                />
                {/* Changed to text due to manual conversion issues without plugins, and backend allows free strings */}
                <p className="text-xs text-muted-foreground">e.g. 21/03/2026 14:30:00</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Sampling Point</Label>
              <div className="flex gap-4">
                <Controller
                  name="samplingPoint"
                  control={control}
                  render={({ field }) => (
                    <>
                      {SAMPLING_POINTS.map((pt) => {
                        const checked = field.value?.includes(pt)
                        return (
                          <label key={pt} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              className="w-4 h-4 rounded border-gray-300 text-primary"
                              checked={checked}
                              onChange={(e) => {
                                const newValues = e.target.checked
                                  ? [...(field.value || []), pt]
                                  : (field.value || []).filter((v) => v !== pt)
                                field.onChange(newValues)
                              }}
                            />
                            <span className="text-sm">{pt}</span>
                          </label>
                        )
                      })}
                    </>
                  )}
                />
              </div>
            </div>

            <Button type="submit" disabled={loading || !isDirty} className="w-full">
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
