
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useChangeLanguage } from "@/contexts/ChangeLanguageContext";
import { ProformaInvoice as PIType } from "@/types";
import { Check, X, FileDown } from "lucide-react";

interface InvoiceListProps {
    invoices: PIType[];
    handleAction: (id: string, action: "accept" | "reject" | "download") => void;
}

export function InvoiceList({ invoices, handleAction }: InvoiceListProps) {
    const { lang } = useChangeLanguage();
    return (
        <Card>
            <CardHeader>
                <CardTitle>{lang === "th" ? "รายการใบ ProForma Invoice" : "Invoice List"}</CardTitle>
                <CardDescription>{lang === "th" ? "จัดการใบ ProForma Invoice" : "Manage your created pro-forma invoices"}</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Invoice ID</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoices.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="text-center text-muted-foreground"
                                >
                                    No invoices created yet
                                </TableCell>
                            </TableRow>
                        ) : (
                            invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-medium">
                                        {invoice.invoice_id || invoice.id}
                                    </TableCell>
                                    <TableCell>{invoice.date}</TableCell>
                                    <TableCell>{invoice.customer || invoice.consignee}</TableCell>
                                    <TableCell>{invoice.location || invoice.notifyParty}</TableCell>
                                    <TableCell>
                                        ${(invoice.total !== undefined ? invoice.total : invoice.totalPrice).toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-medium ${invoice.current_process === "proforma_invoice" ? invoice.status === "pending"
                                                ? "bg-yellow-100 text-yellow-800"
                                                : invoice.status === "approved"
                                                    ? "bg-green-100 text-green-800"
                                                    : "bg-red-100 text-red-800"
                                                : "bg-green-100 text-green-800"}`}
                                        >
                                            {invoice.current_process === "proforma_invoice" ? invoice.status.charAt(0).toUpperCase() +
                                                invoice.status.slice(1) : "Accepted"}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {invoice.status === "pending" && invoice.current_process === "proforma_invoice" && (
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleAction(invoice.invoice_id, "accept")}
                                                >
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleAction(invoice.invoice_id, "reject")}
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                        {invoice.status === "approved" || invoice.current_process !== "proforma_invoice" ? (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleAction(invoice.invoice_id, "download")}
                                            >
                                                <FileDown className="h-4 w-4" />
                                            </Button>
                                        ) : null}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
