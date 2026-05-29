function HelpContent() {
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      {/* 1. Branches */}
      <section>
        <h3 className="font-semibold text-gray-800 mb-1">1. Branch creation</h3>
        <p>
          Each branch represents a physical campus or unit under the institution
          (for example, Main Branch, City Campus). Use the Branch dropdown to
          select which branch you are managing.
        </p>
        <ul className="list-disc ml-4 mt-1 space-y-1">
          <li>
            <span className="font-semibold">Branch Code / ID:</span> Unique
            identifier for the branch used by the API when saving classes and
            sections.
          </li>
          <li>
            <span className="font-semibold">Branch Name:</span> Human readable
            name shown in all dropdowns and tables.
          </li>
        </ul>
      </section>

      {/* 2. Academic year */}
      <section>
        <h3 className="font-semibold text-gray-800 mb-1">2. Academic year</h3>
        <p>
          Use the Academic Year dropdown to select or create the year
          (for example, 2024-2025). The selected year filters classes, sections,
          subjects, and teacher assignments.
        </p>
        <ul className="list-disc ml-4 mt-1 space-y-1">
          <li>
            <span className="font-semibold">Create new year:</span> Use
            “Add New” in the Academic Year dropdown to post a new academic year
            via the <code>academic-year/createacademic-year</code> API.
          </li>
          <li>
            <span className="font-semibold">Set default:</span> “Set Default”
            calls <code>academic-year/setDefault</code> so this year becomes
            pre‑selected for all users.
          </li>
          <li>
            <span className="font-semibold">Delete year:</span> “Delete”
            removes that academic year and refreshes the list and default year.
          </li>
        </ul>
      </section>

      {/* 3. Class creation */}
      <section>
        <h3 className="font-semibold text-gray-800 mb-1">3. Class creation</h3>
        <p>
          The Class dropdown lets you add, edit, and delete class names
          (for example, Grade 1, Grade 2) using the generic CrudDropdown
          component wired to the class APIs.
        </p>
        <ul className="list-disc ml-4 mt-1 space-y-1">
          <li>
            <span className="font-semibold">Add class:</span> “Add New” calls
            <code>POST /classes/create</code> with the current academic year and
            branch ID, then refetches the class list.
          </li>
          <li>
            <span className="font-semibold">Edit class:</span> Editing a class
            name triggers <code>PATCH /classes/updateclassName</code> using the
            class ID resolved from <code>classList</code>.
          </li>
          <li>
            <span className="font-semibold">Delete class:</span> “Delete”
            calls <code>DELETE /classes/deleteclass/:id</code> and updates both
            the dropdown and the table.
          </li>
        </ul>
      </section>

      {/* 4. Section creation */}
      <section>
        <h3 className="font-semibold text-gray-800 mb-1">4. Section creation</h3>
        <p>
          Sections are sub‑groups inside a class (for example, Grade 1 – A,
          Grade 1 – B). They use the same CrudDropdown pattern as classes but
          call section APIs.
        </p>
        <ul className="list-disc ml-4 mt-1 space-y-1">
          <li>
            <span className="font-semibold">Add section:</span> “Add New”
            posts a new section name for the selected class using
            <code>POST /v1/sections/create</code> (or your mapped endpoint).
          </li>
          <li>
            <span className="font-semibold">Edit section:</span> Update the
            section name via <code>PATCH /v1/sections/update</code> by resolving
            the section ID from <code>sectionList</code>.
          </li>
          <li>
            <span className="font-semibold">Delete section:</span> “Delete”
            calls <code>DELETE /v1/sections/delete/:sectionId</code> and
            removes that section from the dropdown and table.
          </li>
        </ul>
      </section>

      {/* 5. Subject creation */}
      <section>
        <h3 className="font-semibold text-gray-800 mb-1">5. Subject creation</h3>
        <p>
          The Subjects Creation dropdown lets you maintain the master list of
          subjects for a branch (for example, English, Maths, Science).
        </p>
        <ul className="list-disc ml-4 mt-1 space-y-1">
          <li>
            <span className="font-semibold">Add subject:</span> Use “Add New”
            to create a subject, which hits
            <code>POST /subjects/create</code> and refreshes the subjects list.
          </li>
          <li>
            <span className="font-semibold">Edit subject:</span> Rename a
            subject using the inline edit and a corresponding
            <code>PATCH /subjects/update</code> call.
          </li>
          <li>
            <span className="font-semibold">Delete subject:</span> Removes the
            subject via <code>DELETE /subjects/delete/:id</code>. Existing
            assignments may be affected depending on backend rules.
          </li>
          <li>
            <span className="font-semibold">Multi‑select:</span> The subjects
            dropdown supports multiple selection for creating combinations per
            class‑section.
          </li>
        </ul>
      </section>

      {/* 6. Create class + sections + subjects */}
      <section>
        <h3 className="font-semibold text-gray-800 mb-1">
          6. Create class, sections & subjects
        </h3>
        <p>
          The “Save Class Sections” button creates or updates the structure for
          a class, its sections, and their subjects for the selected branch 
            and academic year.
        </p>
        </section>
        <ul className="list-disc ml-4 mt-1 space-y-1">
            <li>
                <span className="font-semibold">API call:</span> This action
                triggers <code>POST /class-structure/createOrUpdate</code> with
                the selected class ID, branch ID, academic year ID, and an array
                of sections each containing their assigned subject IDs.
            </li>
            <li>
                <span className="font-semibold">Data format:</span> The payload
                includes the class ID, branch ID, academic year ID, and an
                array of sections where each section has its name and an array
                of subject IDs.
            </li>
            <li>
                <span className="font-semibold">Success feedback:</span> On
                successful creation or update, a success toast notification
                appears, and the class structure is refreshed to reflect the
                latest data.    
            </li>
        </ul>
    </div>
  );
}export default HelpContent;