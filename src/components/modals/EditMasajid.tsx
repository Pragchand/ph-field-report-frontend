import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from "@mui/material";

interface EditMasajidModalProps {
  open: boolean;
  onClose: () => void;
  masajidData: any;
}

const EditMasajidModal: React.FC<EditMasajidModalProps> = ({ open, onClose, masajidData }) => {
  const [form, setForm] = useState(masajidData);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    console.log("Updated masajid:", form);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Masajid Details</DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <TextField label="Name" name="name" value={form.name || ""} onChange={handleChange} />
          <TextField label="Address" name="address" value={form.address || ""} onChange={handleChange} />
          <TextField label="Imam/Sheikh" name="imam_sheikh" value={form.imam_sheikh || ""} onChange={handleChange} />
          <TextField label="Phone" name="phone_number" value={form.phone_number || ""} onChange={handleChange} />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSave}>Update</Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMasajidModal;
