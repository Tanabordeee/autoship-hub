
import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useToast } from "@/hooks/use-toast";
import { ProformaInvoice as PIType } from "@/types";
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import piImg from "@/assets/pi.JPG";
import { InvoiceList } from "@/components/proforma-invoice/InvoiceList";
import { CreateInvoiceForm } from "@/components/proforma-invoice/CreateInvoiceForm";

export default function ProformaInvoice() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<PIType[]>(() => {
    const stored = localStorage.getItem("pap_proforma_invoices");
    return stored ? JSON.parse(stored) : [];
  });

  const handleInvoiceCreated = (newInvoice: PIType) => {
    const updatedInvoices = [...invoices, newInvoice];
    setInvoices(updatedInvoices);
    localStorage.setItem(
      "pap_proforma_invoices",
      JSON.stringify(updatedInvoices)
    );
  };

  const handleAction = async (id: string, action: "accept" | "reject") => {
    // 🔴 กรณี Reject → ทำเหมือนเดิม
    if (action === "reject") {
      const updated = invoices.map((inv) =>
        inv.id === id ? { ...inv, status: "rejected" } : inv
      ) as PIType[];

      setInvoices(updated);
      localStorage.setItem("pap_proforma_invoices", JSON.stringify(updated));

      toast({
        title: "Invoice Rejected",
        description: `Pro-forma Invoice ${id} has been rejected`,
        variant: "destructive",
      });

      return;
    }

    // 🟢 กรณี Accept → เปิด Swal ให้เลือก approver
    const { value } = await Swal.fire({
      title: "Approve Pro-forma Invoice",
      html: `
      <div style="display:flex; flex-direction:column;">
      <label class="swal2-label">PI Approver <span style="color:red">*</span></label>
      <select id="piApprover" class="swal2-select"   style="
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #111827;
  ">
        <option value="">Select PI Approver</option>
        <option value="alice">Alice</option>
        <option value="bob">Bob</option>
      </select>
      </div>

      <div style="margin-top:15px">
        <label class="swal2-label">
        Customer Approver (optional)
      </label>
      <select id="customerApprover" class="swal2-select"
      style="
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #111827;
  ">
        <option value="">Optional</option>
        <option value="customer_a">Customer A</option>
        <option value="customer_b">Customer B</option>
      </select>
      </div>
    `,
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const piApprover = (
          document.getElementById("piApprover") as HTMLSelectElement
        )?.value;

        const customerApprover = (
          document.getElementById("customerApprover") as HTMLSelectElement
        )?.value;

        if (!piApprover) {
          Swal.showValidationMessage("PI Approver is required");
          return;
        }

        return {
          piApprover,
          customerApprover,
        };
      },
    });

    // ถ้ากด cancel
    if (!value) return;

    // ✅ Update invoice
    const updated = invoices.map((inv) =>
      inv.id === id
        ? {
          ...inv,
          status: "accepted",
          piApprover: value.piApprover,
          customerApprover: value.customerApprover || undefined,
        }
        : inv
    ) as PIType[];

    setInvoices(updated);
    localStorage.setItem("pap_proforma_invoices", JSON.stringify(updated));

    toast({
      title: "Invoice Accepted",
      description: `PI ${id} approved by ${value.piApprover}`,
    });
  };

  return (
    <AppLayout allowedRoles={["employee", "admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Pro-forma Invoice
          </h1>
          <p className="text-muted-foreground">
            Create and manage pro-forma invoices
          </p>
        </div>
        <div className="flex justify-between gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Create New Invoice</CardTitle>
              <CardDescription>
                Fill in the details to generate a pro-forma invoice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateInvoiceForm onInvoiceCreated={handleInvoiceCreated} />
            </CardContent>
          </Card>
          <Card className="w-[50%]">
            <CardHeader>
              <CardTitle>Example Pro-forma Invoice</CardTitle>
            </CardHeader>

            <CardContent className="p-5">
              <img
                src={piImg}
                alt="PI Example"
                className="w-full h-full object-contain"
              />
            </CardContent>
          </Card>
        </div>

        <InvoiceList invoices={invoices} handleAction={handleAction} />
      </div>
    </AppLayout>
  );
}
