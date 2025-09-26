import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Checkbox from "@mui/material/Checkbox";
import InputAdornment from "@mui/material/InputAdornment";
import FormControlLabel from "@mui/material/FormControlLabel";
import Typography from "@mui/material/Typography";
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
  months: { month_name: string; planned_value: number }[];
}


const AssignEmployeeForm = ({ open, onClose, eventId, months = [] }: AssignEmployeeFormProps) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(1);
      setSelectedMonths([]);
      setSelectedEmployees([]);
      setSelectAll(false);
    }
  }, [open]);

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

  const handleMonthChange = (month: string) => {
    setSelectedMonths((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month]
    );
  };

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
    if (selectedEmployees.length === 0 || selectedMonths.length === 0) {
      toast.error("Select at least one employee and one month.");
      return;
    }

    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      const payload = selectedMonths.flatMap((month) =>
        selectedEmployees.map((user_id) => ({
          event_id: eventId,
          user_id,
          month_name: month,
        }))
      );

      await Promise.all(
        payload.map((p) =>
          axios.post(`${import.meta.env.VITE_API_URL}/api/employee-assignments`, p, {
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          })
        )
      );

      toast.success("Employee(s) assigned successfully!");
      onClose();
    } catch (err) {
      toast.error("Failed to assign employees.");
      console.error(err);
    }
  };

  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600, fontSize: "1.1rem" }}>
        {step === 1 ? "Select Months" : "Assign Employees"}
      </DialogTitle>

      <DialogContent dividers>
        {step === 1 ? (
          <Box display="grid" gridTemplateColumns="repeat(3, 1fr)" gap={1} mt={1}>
          {months.map((m) => (
            <FormControlLabel
              key={m.month_name}
              control={
                <Checkbox
                  checked={selectedMonths.includes(m.month_name)}
                  onChange={() => handleMonthChange(m.month_name)}
                />
              }
              label={
                <Box display="flex" flexDirection="column">
                  <Typography variant="body2">{m.month_name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {m.planned_value} Plans
                  </Typography>
                </Box>
              }
            />
          ))}
          </Box>
        ) : (
          <>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Employee"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Employee Name</TableCell>
                  <TableCell align="right">
                    Select All
                    <Checkbox checked={selectAll} onChange={handleSelectAll} />
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredEmployees.map((emp) => (
                  <TableRow key={emp.id} hover>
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
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
        {step === 1 ? (
          <Button variant="contained" disabled={selectedMonths.length === 0} onClick={() => setStep(2)}>
            Next
          </Button>
        ) : (
          <Button variant="contained" onClick={handleSubmit}>
            Assign Selected
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AssignEmployeeForm;
