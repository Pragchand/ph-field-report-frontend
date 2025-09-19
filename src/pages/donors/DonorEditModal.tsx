// src/pages/donors/DonorEditModal.tsx
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Stack,
} from "@mui/material";

// Example donor type – adjust to your actual backend schema
export interface Donor {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  gender?: string;
  dob?: string;
  bloodGroup?: string;
  regionId?: number | null;
  bio?: string;
  profile_image?: string | null;
  is_active?: boolean;
}

interface EditDonorModalProps {
  open: boolean;
  onClose: () => void;
  donor: Donor | null;
  onSave: (updatedDonor: Donor) => void;
  regions?: { id: number; name: string }[]; // optional
}

const genderOptions = ["Male", "Female", "Other"];
const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const EditDonorModal: React.FC<EditDonorModalProps> = ({
  open,
  onClose,
  donor,
  onSave,
  regions = [],
}) => {
  const [formData, setFormData] = useState<Donor | null>(donor);

  useEffect(() => {
    setFormData(donor);
  }, [donor]);

  if (!formData) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSubmit = () => {
    if (formData) onSave(formData);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Donor</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            label="Full Name"
            name="name"
            fullWidth
            value={formData.name || ""}
            onChange={handleChange}
          />
          <TextField
            label="Email"
            name="email"
            fullWidth
            value={formData.email || ""}
            onChange={handleChange}
          />
          <TextField
            label="Phone"
            name="phone"
            fullWidth
            value={formData.phone || ""}
            onChange={handleChange}
          />
          <TextField
            label="Address"
            name="address"
            fullWidth
            value={formData.address || ""}
            onChange={handleChange}
          />
          <TextField
            label="City"
            name="city"
            fullWidth
            value={formData.city || ""}
            onChange={handleChange}
          />
          <TextField
            label="State"
            name="state"
            fullWidth
            value={formData.state || ""}
            onChange={handleChange}
          />
          <TextField
            label="Country"
            name="country"
            fullWidth
            value={formData.country || ""}
            onChange={handleChange}
          />
          <TextField
            label="Postal Code"
            name="postalCode"
            fullWidth
            value={formData.postalCode || ""}
            onChange={handleChange}
          />
          <TextField
            select
            label="Gender"
            name="gender"
            fullWidth
            value={formData.gender || ""}
            onChange={handleChange}
          >
            {genderOptions.map((g) => (
              <MenuItem key={g} value={g}>
                {g}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            type="date"
            label="Date of Birth"
            name="dob"
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={formData.dob || ""}
            onChange={handleChange}
          />
          <TextField
            select
            label="Blood Group"
            name="bloodGroup"
            fullWidth
            value={formData.bloodGroup || ""}
            onChange={handleChange}
          >
            {bloodGroups.map((bg) => (
              <MenuItem key={bg} value={bg}>
                {bg}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Region"
            name="regionId"
            fullWidth
            value={formData.regionId || ""}
            onChange={handleChange}
          >
            {regions.map((region) => (
              <MenuItem key={region.id} value={region.id}>
                {region.name}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditDonorModal;
