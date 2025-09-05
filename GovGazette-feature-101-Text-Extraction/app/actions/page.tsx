'use client'

import { useState } from 'react';
import { uploadGazetteFile } from './gazette';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            disabled={pending}
        >
            {pending ? 'Uploading...' : 'Upload PDF'}
        </button>
    );
}

export default function GazetteUploadPage() {
    const [statusMessage, setStatusMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (formData: FormData) => {
        setStatusMessage('');
        setIsSuccess(false);

        const result = await uploadGazetteFile(formData);

        if (result.success) {
            setStatusMessage(result.message!);
            setIsSuccess(true);
        } else {
            setStatusMessage(result.error!);
            setIsSuccess(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Upload a Gazette PDF</h1>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
                            Select PDF File (Max 10MB)
                        </label>
                        <input
                            id="file-upload"
                            type="file"
                            name="file"
                            accept="application/pdf"
                            className="block w-full text-sm text-gray-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-md file:border-0
                                file:text-sm file:font-semibold
                                file:bg-blue-50 file:text-blue-700
                                hover:file:bg-blue-100"
                        />
                    </div>
                    <SubmitButton />
                </form>
                {statusMessage && (
                    <div className={`mt-4 p-3 rounded-md text-sm ${isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {statusMessage}
                    </div>
                )}
            </div>
        </div>
    );
}