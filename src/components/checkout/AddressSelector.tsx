"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchAddresses, setSelectedAddress, addAddress, updateAddress, deleteAddress, upsertAddress } from "@/redux/features/addressSlice";
import { openLoginModal, setRedirectPath } from "@/redux/features/authSlice";
import { FiPlus, FiEdit2, FiTrash2, FiMapPin, FiX } from "react-icons/fi";
import AddressModal from "../address/AddressModal";
import "@/styles/AddressManagement.css";
import { toast } from "react-toastify";

const AddressSelector: React.FC = () => {
    const PENDING_ADDRESS_KEY = "checkoutPendingAddress";
    const dispatch = useDispatch<AppDispatch>();
    const { addresses, selectedAddressId, isLoading } = useSelector((state: RootState) => state.address);
    const { user } = useSelector((state: RootState) => state.auth);

    const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
    const [isFormOpen, setIsFormOpen] = React.useState(false);
    const [editingAddress, setEditingAddress] = React.useState<any>(null);
    const [deleteId, setDeleteId] = React.useState<number | null>(null);
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [isSavingAddress, setIsSavingAddress] = React.useState(false);
    const [formResetKey, setFormResetKey] = React.useState(0);

    useEffect(() => {
        if (user?.id && addresses.length === 0) {
            dispatch(fetchAddresses(user.id));
        }
    }, [dispatch, user?.id, addresses.length]);

    // Select a saved address automatically when nothing is selected
    useEffect(() => {
        if (addresses.length === 0) return;

        const current = addresses.find((a) => a.id === selectedAddressId);
        if (!current) {
            const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
            dispatch(setSelectedAddress(defaultAddr.id));
        }
    }, [addresses, selectedAddressId, dispatch]);

    useEffect(() => {
        if (!user?.id) return;

        const savedDraft = sessionStorage.getItem(PENDING_ADDRESS_KEY);
        if (!savedDraft) return;

        let addressDraft: any;
        try {
            addressDraft = JSON.parse(savedDraft);
        } catch {
            sessionStorage.removeItem(PENDING_ADDRESS_KEY);
            return;
        }

        sessionStorage.removeItem(PENDING_ADDRESS_KEY);
        dispatch(addAddress({ ...addressDraft, user_id: user.id }))
            .unwrap()
            .then((response: any) => {
                const newAddress = response?.data || response;
                if (newAddress?.id) {
                    dispatch(upsertAddress({
                        ...addressDraft,
                        ...newAddress,
                        id: newAddress.id,
                        email: newAddress?.email || addressDraft.email,
                    }));
                    dispatch(setSelectedAddress(newAddress.id));
                }
                setIsFormOpen(false);
                setIsDrawerOpen(false);
                toast.success("Address saved successfully");
            })
            .catch((error) => {
                toast.error(typeof error === "string" ? error : "Failed to save address.");
                setIsDrawerOpen(true);
                setIsFormOpen(true);
            });
    }, [dispatch, user?.id]);

    const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || null;

    const handleSelectAddress = (id: number) => {
        dispatch(setSelectedAddress(id));
        setIsDrawerOpen(false);
        setIsFormOpen(false);
        setEditingAddress(null);
    };

    const openAddForm = () => {
        if (!user?.id) {
            dispatch(setRedirectPath("/checkout"));
            dispatch(openLoginModal());
            return;
        }

        setEditingAddress(null);
        setIsFormOpen(true);
    };

    const handleChangeClick = () => {
        setEditingAddress(null);
        setIsFormOpen(false);
        setIsDrawerOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, addr: any) => {
        e.stopPropagation();
        setEditingAddress(addr);
        setIsFormOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        const wasSelected = selectedAddressId === deleteId;
        setIsDeleting(true);

        try {
            await dispatch(deleteAddress(deleteId)).unwrap();
            if (wasSelected) {
                const remainingAddresses = addresses.filter(
                    (addr) => addr.id !== deleteId
                );

                if (remainingAddresses.length > 0) {
                    dispatch(setSelectedAddress(remainingAddresses[0].id));
                } else {
                    dispatch(setSelectedAddress(null));
                }
            }

            toast.success("Address deleted successfully");
        } catch (err) {
            toast.error("Failed to delete address");
        } finally {
            setIsDeleting(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        setDeleteId(null);
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingAddress(null);
    };

    const handleSaveAddress = async (formData: any) => {
        if (!user?.id) {
            sessionStorage.setItem(PENDING_ADDRESS_KEY, JSON.stringify(formData));
            dispatch(setRedirectPath("/checkout"));
            setIsFormOpen(false);
            setIsDrawerOpen(false);
            dispatch(openLoginModal());
            return;
        }

        const addressData = {
            ...formData,
            user_id: user.id
        };

        setIsSavingAddress(true);
        try {
            if (editingAddress) {
                const result = await dispatch(updateAddress({ id: editingAddress.id, data: addressData }));
                if (updateAddress.fulfilled.match(result)) {
                    const updated = result.payload?.data || result.payload;
                    // Keep the values that were just saved when the server
                    // response does not send them back (for example email).
                    dispatch(upsertAddress({
                        ...editingAddress,
                        ...addressData,
                        ...(updated || {}),
                        id: editingAddress.id,
                        email: updated?.email || addressData.email,
                    }));
                    toast.success("Address updated successfully");
                    closeForm();
                } else {
                    const msg = typeof result.payload === "string" ? result.payload : "Failed to update address";
                    toast.error(msg);
                }
            } else {
                const result = await dispatch(addAddress(addressData));
                if (addAddress.fulfilled.match(result)) {
                    // Auto select newly added address
                    const newAddr = result.payload?.data || result.payload;
                    if (newAddr?.id) {
                        // Keep saved values when the server response does not
                        // send them back (for example email).
                        dispatch(upsertAddress({
                            ...addressData,
                            ...newAddr,
                            id: newAddr.id,
                            email: newAddr?.email || addressData.email,
                        }));
                        dispatch(setSelectedAddress(newAddr.id));
                    }
                    toast.success("Address saved successfully");
                    closeForm();
                    setIsDrawerOpen(false);
                    // Remount the always-open inline form so its fields become empty
                    setFormResetKey((key) => key + 1);
                } else {
                    const msg = typeof result.payload === "string" ? result.payload : "Failed to add address";
                    toast.error(msg);
                }
            }
        } catch {
            toast.error(editingAddress ? "Failed to update address" : "Failed to add address");
        } finally {
            setIsSavingAddress(false);
        }
    };

    if (isLoading && addresses.length === 0) {
        return (
            <div className="address-section">
                <div className="skeleton-card" style={{ height: "84px" }} />
            </div>
        );
    }

    const formatFullAddress = (addr: any) => {
        return [addr.address_line1, addr.city, addr.state, addr.pincode, addr.country]
            .filter(Boolean)
            .join(", ");
    };

    return (
        <div className="address-section">
            <div className="addr-select-heading">
                <h2 className="checkout-heading">Select Delivery Address</h2>
            </div>

            {/* Delivery summary */}
            {selectedAddress ? (
                <div className="addr-summary">
                    <div className="addr-summary-info">
                        <p className="addr-summary-title">
                            Deliver to:{" "}
                            <strong>
                                {selectedAddress.name || user?.name || "User"}
                                {selectedAddress.pincode ? `, ${selectedAddress.pincode}` : ""}
                            </strong>
                        </p>
                        <p className="addr-summary-text" title={formatFullAddress(selectedAddress)}>
                            {formatFullAddress(selectedAddress)}
                        </p>
                    </div>
                    <div className="addr-summary-actions">
                        <button type="button" className="addr-change-btn" onClick={handleChangeClick}>
                            Change
                        </button>
                    </div>
                </div>
            ) : (
                <div className="addr-summary">
                    <div className="addr-summary-info">
                        <p className="addr-summary-title">
                            <strong>Select Delivery Address</strong>
                        </p>
                        <p className="addr-summary-text">
                            {addresses.length === 0
                                ? "You have no saved addresses."
                                : "Choose an address to deliver your order."}
                        </p>
                    </div>
                    <button type="button" className="addr-change-btn" onClick={handleChangeClick}>
                        {addresses.length === 0 ? "Add Address" : "Change"}
                    </button>
                </div>
            )}

            {/* Inline add new address form under the summary */}
            <div className="addr-summary-form">
                <AddressModal
                    key={formResetKey}
                    isOpen
                    inline
                    onClose={() => {}}
                    onSave={handleSaveAddress}
                    initialData={null}
                    isSaving={isSavingAddress}
                />
            </div>

            {/* Right-side drawer */}
            {isDrawerOpen && (
                <div className="addr-drawer-overlay" onClick={() => setIsDrawerOpen(false)}>
                    <aside
                        className="addr-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="addr-drawer-title"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="addr-drawer-header">
                            <h2 className="addr-drawer-title" id="addr-drawer-title">
                                Select delivery address
                            </h2>
                            <button
                                type="button"
                                className="addr-drawer-close"
                                onClick={() => setIsDrawerOpen(false)}
                                aria-label="Close"
                            >
                                <FiX size={22} />
                            </button>
                        </div>

                        <div className="addr-drawer-body">
                            {!isFormOpen && (
                                <div className="addr-drawer-toprow">
                                    <span className="addr-drawer-label">Saved addresses</span>
                                    <button style={{display:"none"}} type="button" className="addr-add-link" onClick={openAddForm}>
                                        <FiPlus size={16} /> Add New
                                    </button>
                                </div>
                            )}

                            {isFormOpen && (
                                <AddressModal
                                    isOpen={isFormOpen}
                                    inline
                                    showCancel
                                    onClose={closeForm}
                                    onSave={handleSaveAddress}
                                    initialData={editingAddress}
                                    isSaving={isSavingAddress}
                                />
                            )}

                            {addresses.length === 0 && !isFormOpen && (
                                <div className="addr-drawer-empty">
                                    <p>You have no saved addresses.</p>
                                    <button type="button" className="btn-add-address-primary" onClick={openAddForm}>
                                        Add New Address
                                    </button>
                                </div>
                            )}

                            {addresses.length > 0 && !isFormOpen && (
                                <ul className="addr-list">
                                    {addresses.map((addr) => {
                                        const isSelected = selectedAddressId === addr.id;
                                        return (
                                            <li
                                                key={addr.id}
                                                className={`addr-row ${isSelected ? "selected" : ""}`}
                                                onClick={() => handleSelectAddress(addr.id)}
                                            >
                                                <span className="addr-row-icon" aria-hidden="true">
                                                    <FiMapPin size={17} />
                                                </span>
                                                <div className="addr-row-content">
                                                    <div className="addr-row-top">
                                                        <span className="addr-row-name">
                                                            {addr.name || user?.name || "User"}
                                                        </span>
                                                        {isSelected && (
                                                            <span className="addr-selected-badge">Selected</span>
                                                        )}
                                                    </div>
                                                    <p className="addr-row-text" title={formatFullAddress(addr)}>
                                                        {formatFullAddress(addr)}
                                                    </p>
                                                </div>
                                                <div className="addr-row-actions">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleEditClick(e, addr)}
                                                        className="btn-action edit"
                                                        title="Edit"
                                                        aria-label="Edit address"
                                                    >
                                                        <FiEdit2 size={14} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleDeleteClick(e, addr.id)}
                                                        className="btn-action delete"
                                                        title="Delete"
                                                        aria-label="Delete address"
                                                    >
                                                        <FiTrash2 size={14} />
                                                    </button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </aside>
                </div>
            )}

            {deleteId && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <h3>Delete Address?</h3>
                        <p>This action cannot be undone.</p>

                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={cancelDelete}>
                                Cancel
                            </button>

                            <button
                                className="btn-delete"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddressSelector;
