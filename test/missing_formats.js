require('chai').should();
const j2m = require('../index');

describe('JIRA to Markdown - Missing Formats', () => {
    it('should convert {quote} blocks properly', () => {
        const jira = '{quote}\nThis is a quote block.\n{quote}';
        const expected = '> This is a quote block.';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert \\\\ for line breaks', () => {
        const jira = 'Line 1\\\\\nLine 2';
        // Markdown uses two spaces at the end of the line for a line break or <br>
        // Here we expect it to probably map to <br> or just newline if it's already a newline.
        // But JIRA \\ is explicit line break.
        const expected = 'Line 1  \nLine 2';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert ---- horizontal ruler', () => {
        const jira = 'Text\n----\nMore Text';
        const expected = 'Text\n---\nMore Text';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert -- en dash', () => {
        const jira = '1990--2000';
        // const expected = '1990&ndash;2000';
        const result = j2m.to_markdown(jira);
        result.should.include('&ndash;');
    });

    it('should convert --- em dash', () => {
        const jira = 'Wait---what?';
        // const expected = 'Wait&mdash;what?';
        const result = j2m.to_markdown(jira);
        result.should.include('&mdash;');
    });

    it('should convert citation ??citation??', () => {
        const jira = '??citation??';
        const expected = '<cite>citation</cite>';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert attachment links [^attachment.ext]', () => {
        const jira = 'See [^image.png]';
        // Markdown doesn't have a direct equivalent for attachment link without URL.
        // But maybe we can convert it to a link with the filename.
        const expected = 'See [image.png](image.png)';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert anchors {anchor:name}', () => {
        const jira = '{anchor:here}';
        const expected = '<a name="here"></a>';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert links to anchors [#anchor]', () => {
        const jira = 'See [#here]';
        const expected = 'See [here](#here)';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });

    it('should convert user mentions [~username]', () => {
        const jira = 'Hey [~jdoe]';
        // In GH markdown, it is @jdoe.
        const expected = 'Hey @jdoe';
        const result = j2m.to_markdown(jira);
        result.should.eql(expected);
    });
});

describe('Markdown to JIRA - New Formats', () => {
    it('should NOT convert email addresses to user mentions', () => {
        const markdown = 'Email me at user@example.com';
        const expected = 'Email me at user@example.com';
        const result = j2m.to_jira(markdown);
        result.should.eql(expected);
    });

    it('should convert user mentions properly', () => {
        const markdown = 'Hey @jdoe';
        const expected = 'Hey [~jdoe]';
        const result = j2m.to_jira(markdown);
        result.should.eql(expected);
    });
});
