import { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Checkbox,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import axios from "axios";
import toast from "react-hot-toast";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";

interface Employee {
  id: number;
  name: string;
}

interface AssignEmployeeFormProps {
  open: boolean;
  onClose: () => void;
  eventId: number;
  monthName: string;
}

const AssignEmployeeForm = ({
  open,
  onClose,
  eventId,
  monthName,
}: AssignEmployeeFormProps) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        if (!token) {
          localStorage.clear();
          window.location.href = "/";
          return;
        }

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/users/employees`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setEmployees(response.data);
      } catch (err) {
        console.error("Failed to fetch employees", err);
        toast.error("Failed to load employee list.");
      }
    };
    fetchEmployees();
  }, []);

  useEffect(() => {
    setSelectedEmployees([]);
    setSelectAll(false);
  }, [monthName, open]);

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(employees.map((emp) => emp.id));
    }
    setSelectAll(!selectAll);
  };

  const handleCheckboxChange = (id: number) => {
    if (selectedEmployees.includes(id)) {
      setSelectedEmployees(selectedEmployees.filter((empId) => empId !== id));
      setSelectAll(false);
    } else {
      setSelectedEmployees([...selectedEmployees, id]);
      if (selectedEmployees.length + 1 === employees.length) setSelectAll(true);
    }
  };

  const handleSubmit = async () => {
    if (selectedEmployees.length === 0) {
      toast.error("Please select at least one employee.");
      return;
    }

    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      const payload = selectedEmployees.map((user_id) => ({
        event_id: eventId,
        user_id,
        month_name: monthName,
      }));

      await Promise.all(
        payload.map((p) =>
          axios.post(`${import.meta.env.VITE_API_URL}/api/employee-assignments`, p, {
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          })
        )
      );

      toast.success("Employee(s) assigned successfully!");
      onClose();
    } catch (err: unknown) {
      toast.error("Failed to assign employee(s).");
      console.error(err);
    }
  };

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Assign Employee for {monthName}</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            placeholder="Search Employee"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Employee Name</TableCell>
              <TableCell align="right">
                <Checkbox checked={selectAll} onChange={handleSelectAll} />
                Select All
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredEmployees.map((emp) => (
              <TableRow key={emp.id}>
                <TableCell>{emp.name}</TableCell>
                <TableCell align="right">
                  <Checkbox
                    checked={selectedEmployees.includes(emp.id)}
                    onChange={() => handleCheckboxChange(emp.id)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          sx={{ backgroundColor: "#003f8a", "&:hover": { backgroundColor: "#002e6b" } }}
        >
          Assign Selected
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AssignEmployeeForm;
