import React from 'react';
import {connect} from 'react-redux';
import {getSaveState, subscribeSaveState, requestSave} from './save-store';

const LABELS = {
    ko: {saved: '저장 완료', saving: '저장 중…', failed: '저장에 실패했어요', changed: '아직 저장하지 않은 내용이 있어요',
        save: '바로 저장하기'},
    en: {saved: 'Saved', saving: 'Saving…', failed: "Couldn't save", changed: 'You have unsaved changes', save: 'Save now'}
};

const textStyle = {color: '#fff', fontSize: '12px'};
const buttonStyle = {height: '32px', padding: '0 14px', borderRadius: '8px', color: '#fff', fontSize: '12px',
    fontWeight: 700, cursor: 'pointer', border: '1px solid rgba(255,255,255,.55)', background: 'rgba(255,255,255,.14)'};

// Rendered inside the editor menu bar in place of TurboWarp's "Save to your computer".
// Shows one of: "Saving", "Saved" while the site holds the latest project, or a message with the Save button
// when the save failed or the project has changes the site has not saved (scratchGui.projectChanged, kept by
// the bridge).
// Fixed to the top right of the frame: the GUI is laid out at least 1024px wide, so in a narrower frame
// the end of the menu bar is cut off.
class StudioSaveStatus extends React.Component {
    constructor (props) {
        super(props);
        this.state = getSaveState();
    }
    componentDidMount () {
        this.unsubscribe = subscribeSaveState(s => this.setState(s));
    }
    componentWillUnmount () {
        this.unsubscribe();
    }
    renderContent (t) {
        const {status} = this.state;
        if (status === 'saving') {
            return <span data-studio="save-status" style={textStyle}>{t.saving}</span>;
        }
        if (status !== 'failed' && !this.props.projectChanged) {
            return <span data-studio="save-status" style={textStyle}>{t.saved}</span>;
        }
        return [
            <span key="status" data-studio="save-status" style={textStyle}>
                {status === 'failed' ? t.failed : t.changed}
            </span>,
            <button
                key="save"
                data-studio="save-button"
                style={buttonStyle}
                onClick={requestSave}
            >{t.save}</button>
        ];
    }
    render () {
        if (!this.state.enabled) return null;
        const t = LABELS[this.props.locale] || LABELS.ko;
        return (
            <div
                data-studio="save"
                style={{position: 'fixed', top: 0, right: 0, height: '3rem', padding: '0 12px', zIndex: 50,
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: 'var(--menu-bar-background, #855cd6)'}}
            >
                {this.renderContent(t)}
            </div>
        );
    }
}

const mapStateToProps = state => ({
    projectChanged: state.scratchGui.projectChanged
});

export default connect(mapStateToProps)(StudioSaveStatus);
