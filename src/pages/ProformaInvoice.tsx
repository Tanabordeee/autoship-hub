
import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useToast } from "@/hooks/use-toast";
import { PiItemForm, ProformaInvoice as PIType } from "@/types";
import api from "@/lib/axios";
import { ArrowBigRight } from "lucide-react"
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InvoiceList } from "@/components/proforma-invoice/InvoiceList";
import { CreateInvoiceForm } from "@/components/proforma-invoice/CreateInvoiceForm";
import ExampleInvoice from "@/components/proforma-invoice/ExampleInvoice";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useProcess } from "@/contexts/ProcessContext";
import { useChangeLanguage } from "@/contexts/ChangeLanguageContext";
import { User } from "@/types";
export default function ProformaInvoice() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { setActiveProcess } = useProcess();
  const { lang } = useChangeLanguage();
  const [invoices, setInvoices] = useState<PIType[]>([]);
  const [approver, setApprover] = useState<User[]>([])
  const fetch_approver = async () => {
    try {
      const res = await api.get("/approver")
      setApprover(res.data)
    } catch (error) {
      console.log(error)
    }
  }
  useEffect(() => {
    fetch_approver()
  }, [])
  const handleNext = () => {
    if (invoices.length === 0) return;

    navigate("/lc-check")
    setActiveProcess("lc_check")

    const lastInvoice = invoices[invoices.length - 1];
    localStorage.setItem("transaction_id", lastInvoice.transaction_id || "")

    // Robust array handling for proforma_id
    try {
      const raw = localStorage.getItem("proforma_id");
      let existing: number[] = [];

      if (raw) {
        const parsed = JSON.parse(raw);
        existing = (Array.isArray(parsed) ? parsed : [parsed])
          .map(id => parseInt(id?.toString() || ""))
          .filter(id => !isNaN(id));
      }

      const newId = parseInt(lastInvoice.id?.toString() || "");
      if (!isNaN(newId) && !existing.includes(newId)) {
        existing.push(newId);
      }

      localStorage.setItem("proforma_id", JSON.stringify(existing));
    } catch (e) {
      // Fallback if localStorage had a plain string or invalid JSON
      const raw = localStorage.getItem("proforma_id");
      const newId = parseInt(lastInvoice.id?.toString() || "");

      let nextVal: number[] = !isNaN(newId) ? [newId] : [];
      if (raw) {
        const oldId = parseInt(raw);
        if (!isNaN(oldId) && oldId !== newId) {
          nextVal.unshift(oldId);
        }
      }
      localStorage.setItem("proforma_id", JSON.stringify(nextVal));
    }
  }
  const [formData, setFormData] = useState({
    consignee: `DOOKDIK CUSTOMER
199, AKINA
GUNMA JAPAN`,
    notifyParty: `DOOKDIK CUSTOMER
199, AKINA
GUNMA JAPAN`,
    shipper: "XYZ Exporter Ltd.",
    proformaid: "PI-2024-001",
    date: "2024-12-29",
    payment_term: "T/T 100% in advance",
    account_number: "123-456-7890",
    swift_code: "BKTHBKK",
    bank: "Bangkok Bank",
    term_condition: "All goods are sold as is",
    port_of_discharge: "Bangkok Port",
    port_of_loading: "Shanghai Port",
  });

  const [isDuplicate, setIsDuplicate] = useState(false);

  useEffect(() => {
    if (formData.proformaid) {
      const exists = invoices.map((inv) => inv.invoice_id).includes(formData.proformaid);
      setIsDuplicate(exists);
    } else {
      setIsDuplicate(false);
    }
  }, [formData.proformaid, invoices]);

  const [pi_items, setPiItems] = useState<PiItemForm[]>([
    {
      description: "Used Toyota Hilux Pickup Truck",
      unit: 1,
      unit_price: 25000,
      amount_in_usd: 25000,
      year_of_manufacture: "2020",
      chassis: "JT1234567890ABC",
      hs_code: "8703.23",
      freight_desc: "Sea Freight",
      freight_unit: 1,
      freight_unit_price: 1500,
      freight_amount: 1500,
      insurance_desc: "Marine Insurance",
      insurance_unit: 1,
      insurance_unit_price: 300,
      insurance_amount: 300,
    },
  ]);
  useEffect(() => {
    fetch_invoice()
  }, [])
  const fetch_invoice = async () => {
    try {
      const res = await api.get("/proforma_invoices")
      setInvoices(res.data)
    } catch (error) {
      console.log(error)
    }
  }
  const handleInvoiceCreated = (newInvoice: PIType) => {
    // Refresh from server to ensure we have the latest data
    fetch_invoice();
  };

  const handleAction = async (id: string, action: "accept" | "reject" | "download") => {
    // ⬇️ DOWNLOAD PDF
    if (action === "download") {
      try {
        const response = await api.get(`/proforma_invoices/${id}/pdf`, {
          responseType: "blob",
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `invoice_${id}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast({ title: "Success", description: "PDF downloaded successfully" });
      } catch (error) {
        console.error("Download error:", error);
        toast({ title: "Error", description: "Failed to download PDF", variant: "destructive" });
      }
      return;
    }

    // 🔴 REJECT
    if (action === "reject") {
      try {
        await api.post(`/proforma_invoices/reject/${id}`);

        // Refresh from server
        fetch_invoice();

        toast({
          title: "Invoice Rejected",
          description: `Pro-forma Invoice ${id} has been rejected on server`,
          variant: "destructive",
        });
      } catch (error) {
        console.error("Reject error:", error);
        toast({ title: "Error", description: "Failed to reject invoice", variant: "destructive" });
      }
      return;
    }

    // 🟢 ACCEPT (Approve)
    const { value } = await Swal.fire({
      title: "Approve Pro-forma Invoice",
      html: `
      <div style="display:flex; flex-direction:column;">
      <label class="swal2-label">PI Approver <span style="color:red">*</span></label>
      <select id="piApprover" class="swal2-select" style="background-color: #f9fafb; border: 1px solid #d1d5db; color: #111827;">
        <option value="">Select PI Approver</option>
        ${approver.map((user) => `<option value="${user.name}">${user.name}</option>`).join("")}
      </select>
      </div>
    `,
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const piApprover = (document.getElementById("piApprover") as HTMLSelectElement)?.value;
        if (!piApprover) {
          Swal.showValidationMessage("PI Approver is required");
          return;
        }
        return { piApprover };
      },
    });

    if (!value) return;

    try {
      await api.post(`/proforma_invoices/approve/${id}`, {
        approver: value.piApprover,
      });

      // Refresh from server
      fetch_invoice();

      toast({
        title: "Invoice Accepted",
        description: `PI ${id} approved by ${value.piApprover} on server`,
      });
    } catch (error) {
      console.error("Approve error:", error);
      toast({ title: "Error", description: "Failed to approve invoice", variant: "destructive" });
    }
  };

  // Construct a preview object that matches the PIType structure roughly
  // We cast it to any or Partial<PIType> because some fields like id might be placeholders
  const previewInvoice: any = {
    id: formData.proformaid || "DRAFT",
    date: formData.date,
    consignee: formData.consignee,
    notifyParty: formData.notifyParty,
    shipper: formData.shipper,
    payment_term: formData.payment_term,
    account_number: formData.account_number,
    swift_code: formData.swift_code,
    bank: formData.bank,
    term_condition: formData.term_condition,
    port_of_discharge: formData.port_of_discharge,
    port_of_loading: formData.port_of_loading,
    pi_items: pi_items,
    totalPrice: pi_items.reduce((sum, p) => sum + (p.amount_in_usd || 0), 0)
  };

  return (
    <AppLayout allowedRoles={["employee", "admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            ProForma Invoice
          </h1>
          <p className="text-muted-foreground">
            {lang === "th" ? "สร้างและจัดการใบ ProForma Invoices" : "Create and manage ProForma Invoices"}
          </p>
        </div>
        <div className="flex justify-between gap-5">
          <Card>
            <CardHeader>
              <CardTitle>{lang === "th" ? "สร้างใบ ProForma Invoice" : "Create New ProForma Invoice"}</CardTitle>
              <CardDescription>
                {lang === "th" ? "กรุณากรอกรายละเอียดเพื่อสร้างใบ ProForma Invoice" : "Fill in the details to generate a pro-forma invoice"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateInvoiceForm
                onInvoiceCreated={handleInvoiceCreated}
                formData={formData}
                setFormData={setFormData}
                pi_items={pi_items}
                setPiItems={setPiItems}
                isDuplicate={isDuplicate}
              />
            </CardContent>
          </Card>
          <Card className="w-[50%]">
            <CardHeader>
              <CardTitle>{lang === "th" ? "ตัวอย่างใบ ProForma Invoice" : "Example ProForma Invoice"}</CardTitle>
            </CardHeader>

            <CardContent className="p-5">
              <ExampleInvoice invoice={previewInvoice} />
            </CardContent>
          </Card>
        </div>

        <InvoiceList invoices={invoices} handleAction={handleAction} />
        <div className="flex justify-end">
          <Button className="w-[30%]" onClick={handleNext}>{lang === "th" ? "ถัดไป" : "Next"} <ArrowBigRight className="ml-2 h-4 w-4" /></Button>
        </div>
      </div>
    </AppLayout>
  );
}
