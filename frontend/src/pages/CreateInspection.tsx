import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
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
import type { Standard, GrainResult } from "@/types"

const API_BASE = "http://localhost:3001"

const schema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  standardId: z.string().min(1, { message: "Standard is required" }),
  note: z.string().optional(),
  price: z.number().min(0).max(100000).optional().or(z.literal('')),
  samplingPoint: z.array(z.string()).optional(),
  samplingDateTime: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const SAMPLING_POINTS = ["Front End", "Back End", "Other"]

export function CreateInspection() {
  const navigate = useNavigate()
  const [standards, setStandards] = useState<Standard[]>([])
  const [rawData, setRawData] = useState<GrainResult[] | null>(null)
  const [fileError, setFileError] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState("")

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      samplingPoint: [],
    },
  })

  useEffect(() => {
    axios
      .get(`${API_BASE}/standard`)
      .then((res) => setStandards(res.data))
      .catch(() => setSubmitError("Failed to load standards"))
  }, [])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith(".json")) {
      setFileError("Please upload a .json file")
      setRawData(null)
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string)
        if (Array.isArray(json)) {
          setRawData(json)
          setFileError("")
        } else {
          setFileError("JSON must contain an array of raw data")
          setRawData(null)
        }
      } catch (err) {
        setFileError("Invalid JSON format")
        setRawData(null)
      }
    }
    reader.readAsText(file)
  }

  const onSubmit = async (data: FormData) => {
    if (!rawData) {
      setFileError("Raw data file is required")
      return
    }

    setLoading(true)
    setSubmitError("")

    try {
      // Validate date if exists
      let formattedDate = ""
      if (data.samplingDateTime) {
        const d = dayjs(data.samplingDateTime)
        if (d.isValid()) {
          formattedDate = d.format("DD/MM/YYYY HH:mm:ss")
        }
      }

      const payload = {
        ...data,
        price: (data.price === "" || data.price === undefined || (typeof data.price === 'number' && isNaN(data.price))) ? undefined : data.price,
        samplingDateTime: formattedDate || undefined,
        rawData,
      }

      const res = await axios.post(`${API_BASE}/history`, payload)
      navigate(`/result/${res.data.id}`)
    } catch (err: any) {
      setSubmitError(err.response?.data?.error || "Failed to create inspection")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Create Inspection</h1>
        <Button variant="outline" onClick={() => navigate("/history")}>Cancel</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inspection Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {submitError && <div className="text-red-500 font-medium text-sm">{submitError}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Name <span className="text-red-500">*</span></Label>
                <Input {...register("name")} placeholder="Inspection name" />
                {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Standard <span className="text-red-500">*</span></Label>
                <select
                  {...register("standardId")}
                  className="flex h-10 w-full mb-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Select a standard...</option>
                  {standards.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                {errors.standardId && <p className="text-red-500 text-xs">{errors.standardId.message}</p>}
              </div>
            </div>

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
                  type="datetime-local"
                  {...register("samplingDateTime")}
                />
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

            {/* RAW DATA UPLOAD */}
            <div className="space-y-2 pt-4 border-t">
              <Label>Upload Raw Data (JSON) <span className="text-red-500">*</span></Label>
              <Input type="file" accept=".json" onChange={handleFileUpload} />
              {fileError && <p className="text-red-500 text-xs">{fileError}</p>}
              {rawData && <p className="text-green-600 text-xs font-medium">Loaded {rawData.length} grains successfully.</p>}
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Processing..." : "Submit Inspection"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
