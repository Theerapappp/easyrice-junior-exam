import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import axios from "axios"
import dayjs from "dayjs"

import {
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui"
import type { HistoryRecord } from "@/types"

const API_BASE = "http://localhost:3001"

export function Result() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [data, setData] = useState<HistoryRecord | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!id) return
    axios
      .get(`${API_BASE}/history/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.error || "Failed to load record"))
  }, [id])

  if (error) {
    return <div className="text-red-500 font-medium text-center mt-10 font-thai">{error}</div>
  }

  if (!data) {
    return <div className="text-center mt-10 animate-pulse text-muted-foreground font-thai">Loading result...</div>
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8">
      {/* Top Header Actions */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          className="font-medium text-muted-foreground hover:text-black flex items-center gap-2"
          onClick={() => navigate("/history")}
        >
          <span className="text-xl">←</span> Back
        </Button>
        <Button
          className="bg-black hover:bg-gray-800 font-medium px-8"
          onClick={() => navigate(`/edit/${data.id}`)}
        >
          Edit
        </Button>
      </div>

      <h1 className="text-5xl font-bold text-center">Inspection</h1>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
        {/* Left Column: Image */}
        <div className="space-y-4">
          <div className="aspect-[3/4] rounded-lg overflow-hidden border-4 border-white shadow-xl bg-black">
            <img
              src="/inspection-photo.png"
              alt="Rice Inspection"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Column: Detailed Info and Results */}
        <div className="space-y-6">
          <Card className="shadow-md border-none bg-[#f9fafb]">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-y-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground font-medium">Create Date - Time</p>
                  <p className="font-semibold text-base">{dayjs(data.createdAt).format("DD/MM/YYYY - HH:mm:ss")}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground font-medium">Inspection ID:</p>
                  <p className="font-semibold text-base">{data.id.substring(0, 12)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground font-medium">Standard:</p>
                  <p className="font-semibold text-base">{data.standardName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground font-medium">Total Sample:</p>
                  <p className="font-semibold text-base">{data.totalSample} kernal</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground font-medium">Update Date - Time:</p>
                  <p className="font-semibold text-base">{dayjs(data.updatedAt).format("DD/MM/YYYY - HH:mm:ss")}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-none bg-[#f9fafb]">
            <CardContent className="p-4">
              <p className="text-muted-foreground font-medium text-sm mb-1">Note</p>
              <p className="font-medium">{data.note || "-"}</p>
            </CardContent>
          </Card>

          <Card className="shadow-md border-none">
            <CardContent className="p-0">
              <div className="p-4 bg-white border-b">
                <h3 className="font-bold text-lg">Composition</h3>
              </div>
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-bold text-black">Name</TableHead>
                    <TableHead className="text-right font-bold text-black">Length</TableHead>
                    <TableHead className="text-right font-bold text-black px-6">Actual</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.composition.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium font-thai">{item.name}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{item.lengthRange}</TableCell>
                      <TableCell className="text-right font-bold text-green-600 px-6">
                        {item.actualPercent.toFixed(2)} %
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="shadow-md border-none">
            <CardContent className="p-0">
              <div className="p-4 bg-white border-b">
                <h3 className="font-bold text-lg">Defect Rice</h3>
              </div>
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-bold text-black">Name</TableHead>
                    <TableHead className="text-right font-bold text-black px-6">Actual</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.defect.map((item) => (
                    <TableRow key={item.key} className={item.key === 'total' ? 'bg-muted/30 font-bold' : ''}>
                      <TableCell className="font-medium font-thai">{item.name}</TableCell>
                      <TableCell className={`text-right font-bold px-6 ${item.key === 'total' ? 'text-green-600' : 'text-green-600'}`}>
                        {item.actualPercent.toFixed(2)} %
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
