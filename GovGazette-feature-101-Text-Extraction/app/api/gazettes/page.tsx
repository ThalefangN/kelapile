'use client'

import { useState } from 'react';
import useSWR from 'swr';
import { GazetteRecord } from '../../types/gazette';

const fetcher = (url: string) => fetch(url).then(res => res.json());

function SubmitButton({ isPending }: { isPending: boolean }) {
    return (
        <button
            type="submit"
            className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            disabled={isPending}
        >
            {isPending ? 'Uploading...' : 'Upload PDF'}
        </button>
    );
}

export default function GazettePage() {
    const [statusMessage, setStatusMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isPending, setIsPending] = useState(false);

    // Use SWR to handle data fetching and revalidation
    const { data: gazettes, error, mutate } = useSWR<GazetteRecord[]>('/api/gazettes/list', fetcher);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsPending(true);
        setStatusMessage('');
        setIsSuccess(false);

        const formData = new FormData(event.currentTarget);
        
        try {
            const response = await fetch('/api/gazettes/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (response.ok) {
                setStatusMessage("File uploaded & processed successfully!");
                setIsSuccess(true);
                mutate(); // Trigger SWR to re-fetch the gazettes list
            } else {
                setStatusMessage(result.error || "Upload failed");
                setIsSuccess(false);
            }
        } catch (err) {
            setStatusMessage("Internal server error during upload.");
            setIsSuccess(false);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-6 flex flex-col items-center">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Upload a Gazette PDF</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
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
                    <SubmitButton isPending={isPending} />
                </form>
                {statusMessage && (
                    <div className={`mt-4 p-3 rounded-md text-sm ${isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {statusMessage}
                    </div>
                )}
            </div>

            <div className="mt-8 w-full max-w-4xl">
                <h2 className="text-xl font-bold text-gray-800 text-center mb-4">Uploaded Gazettes</h2>
                {error && <p className="text-center text-red-500">Failed to load gazettes.</p>}
                {!gazettes && !error && <p className="text-center text-gray-500">Loading gazettes...</p>}
                {gazettes && gazettes.length === 0 && <p className="text-center text-gray-500">No gazettes uploaded yet.</p>}
                {gazettes && gazettes.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {gazettes.map((gazette) => (
                            <li key={gazette.id} className="bg-white rounded-md shadow-md p-4 flex flex-col space-y-2">
                                <a 
                                    href={gazette.file_url} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="text-blue-600 hover:underline font-semibold truncate"
                                    title={gazette.file_name}
                                >
                                    {gazette.file_name}
                                </a>
                                <p className="text-gray-500 text-sm">
                                    Status: <span className={`font-medium ${gazette.processing_status === 'completed' ? 'text-green-600' : gazette.processing_status === 'failed' ? 'text-red-600' : 'text-yellow-600'}`}>{gazette.processing_status}</span>
                                </p>
                                {gazette.extracted_text && (
                                    <div className="text-gray-700 text-xs mt-2 p-2 bg-gray-50 rounded-md">
                                        <p className="font-bold mb-1">Text Preview:</p>
                                        <p className="line-clamp-3">{gazette.extracted_text}</p>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
