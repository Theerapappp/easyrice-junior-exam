import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import dayjs from "dayjs"
import { Search, Trash2, ArrowRight } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Modal,
} from "@/components/ui"
import type { HistoryRecord } from "@/types"

const API_BASE = "http://localhost:3001"

export function History() {
  const navigate = useNavigate()
  const [data, setData] = useState<HistoryRecord[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const [searchId, setSearchId] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const fetchHistory = async (p: number) => {
    setLoading(true)
    setError("")
    try {
      const res = await axios.get(`${API_BASE}/history`, {
        params: { page: p, limit },
      })
      if (res.data.data) {
        setData(res.data.data)
        setTotal(res.data.total)
      } else {
        setData(res.data)
        setTotal(res.data.length)
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch history")
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchId.trim()) return fetchHistory(1)
    
    setLoading(true)
    setError("")
    try {
      const res = await axios.get(`${API_BASE}/history/${searchId.trim()}`)
      setData([res.data])
      setTotal(1)
      setPage(1)
    } catch (err: any) {
      setData([])
      setTotal(0)
      setError(err.response?.data?.error || "Not found")
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setSearchId("")
    setPage(1)
    fetchHistory(1)
  }

  const handleDeleteSelected = async () => {
    if (loading || selectedIds.size === 0) return;
    
    setLoading(true);
    setError("");
    setIsConfirmingDelete(false);
    
    const idsToDelete = Array.from(selectedIds);
    try {
      await axios.post(`${API_BASE}/history/batch-delete`, {
        ids: idsToDelete,
      });
      
      setSelectedIds(new Set());
      if (data.length === idsToDelete.length && page > 1) {
        setPage(page - 1);
      } else {
        await fetchHistory(page);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to delete records");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id: string, e: React.SyntheticEvent) => {
    e.stopPropagation()
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  useEffect(() => {
    if (!searchId) {
      fetchHistory(page)
    }
  }, [page])

  const totalPages = Math.ceil(total / limit) || 1

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Inspection History</h1>
        <Button onClick={() => navigate("/create")}>New Inspection</Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle>Search & Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1 w-full sm:w-80">
              <label className="text-sm font-medium">Inspection ID</label>
              <Input
                placeholder="Enter ID..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} disabled={loading}>
              <Search className="mr-2 h-4 w-4" /> Search
            </Button>
            <Button variant="outline" onClick={handleClear} disabled={loading}>
              Clear
            </Button>
            
            <div className="ml-auto flex items-center gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  disabled={selectedIds.size === 0 || loading}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsConfirmingDelete(true);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Selected ({selectedIds.size})
                </Button>
              </div>
          </div>
        </CardContent>
      </Card>

      <Modal 
        open={isConfirmingDelete} 
        onClose={() => setIsConfirmingDelete(false)} 
        title="Confirm Deletion"
      >
        <div className="space-y-6">
          <p className="text-muted-foreground">
            Are you sure you want to delete <span className="font-bold text-black">{selectedIds.size}</span> selected records? This action cannot be undone.
          </p>
          <div className="flex gap-4 justify-end">
            <Button
              variant="outline"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteSelected}
              disabled={loading}
            >
              {loading ? "Deleting..." : "Delete Permanently"}
            </Button>
          </div>
        </div>
      </Modal>

      {error && <div className="text-red-500 font-medium">{error}</div>}

      <Card>
        <div className="relative w-full overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 cursor-pointer"
                    checked={data.length > 0 && data.every(d => selectedIds.has(d.id))}
                    onChange={(e) => {
                      const newSelected = new Set(selectedIds)
                      if (e.target.checked) {
                        data.forEach(d => newSelected.add(d.id))
                      } else {
                        data.forEach(d => newSelected.delete(d.id))
                      }
                      setSelectedIds(newSelected)
                    }}
                  />
                </TableHead>
                <TableHead>Create Date-Time</TableHead>
                <TableHead>Inspection ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Standard</TableHead>
                <TableHead>Note</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">Loading...</TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">No records found</TableCell>
                </TableRow>
              ) : (
                data.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => navigate(`/result/${row.id}`)}
                  >
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 cursor-pointer"
                        checked={selectedIds.has(row.id)}
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleSelect(row.id, e)
                        }}
                        readOnly
                      />
                    </TableCell>
                    <TableCell>{dayjs(row.createdAt).format("DD/MM/YYYY HH:mm:ss")}</TableCell>
                    <TableCell className="font-mono text-sm">{row.id.split('-')[0]}...</TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                        {row.standardName}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground">
                      {row.note || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">
                        View <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination Controls */}
        {!searchId && data.length > 0 && (
          <div className="flex items-center justify-between p-4 border-t">
            <span className="text-sm text-muted-foreground">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} entries
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
              >
                Previous
              </Button>
              <div className="text-sm font-medium">
                Page {page} of {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
