"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Field from "@/components/shared/Field";
import NativeSelect from "@/components/shared/NativeSelect";
import { SITE } from "@/lib/constants";
import { isValidEmail } from "@/lib/password";

// Opens the visitor's email app with the message filled in; nothing is stored on our side
const ContactForm = () => {
  const [values, setValues] = useState({ name: "", email: "", topic: "Buying", message: "" });
  const [touched, setTouched] = useState(false);
  const errors = {
    name: values.name.trim().length < 2 ? "Enter your name." : "",
    email: !isValidEmail(values.email) ? "Enter a valid email address." : "",
    message: values.message.trim().length < 10 ? "Write at least 10 characters." : "",
  };
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    const subject = encodeURIComponent(`[${values.topic}] Message from ${values.name}`);
    const body = encodeURIComponent(`${values.message}\n\n${values.name}\n${values.email}`);
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    toast.success("Your email app should open with the message ready to send.");
  };

  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
      <Field label="Name" htmlFor="contact-name" error={touched && errors.name}>
        <Input id="contact-name" value={values.name} onChange={set("name")} autoComplete="name" />
      </Field>
      <Field label="Email" htmlFor="contact-email" error={touched && errors.email}>
        <Input id="contact-email" type="email" value={values.email} onChange={set("email")} autoComplete="email" />
      </Field>
      <Field label="Topic" htmlFor="contact-topic" className="sm:col-span-2">
        <NativeSelect id="contact-topic" value={values.topic} onChange={set("topic")}>
          {["Buying", "Selling", "Payments and refunds", "Account", "Something else"].map((topic) => <option key={topic}>{topic}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Message" htmlFor="contact-message" className="sm:col-span-2" error={touched && errors.message}>
        <Textarea id="contact-message" rows={5} value={values.message} onChange={set("message")} maxLength={2000} />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg">Send message</Button>
      </div>
    </form>
  );
};

export default ContactForm;
